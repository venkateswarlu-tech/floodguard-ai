import React from 'react';
import { TrendingUp, CloudRain, AlertTriangle, Activity } from 'lucide-react';
import { useFloodData } from '../context/FloodDataContext';
import { useLanguage } from '../context/LanguageContext';
import { RISK_LEVELS } from '../utils/constants';

export const OverviewCards = ({ setActiveTab }) => {
  const { stations, alerts } = useFloodData();
  const { t } = useLanguage();

  const activeAlerts = alerts.filter((a) => a.status === 'ACTIVE');
  const criticalStations = stations.filter((s) => s.riskAnalysis?.riskLevel === 'CRITICAL');
  const highRiskStations = stations.filter((s) => s.riskAnalysis?.riskLevel === 'HIGH RISK');

  let totalRisk = 0;
  let maxRateOfRise = -999;
  let maxRateStation = null;
  let peakRainfall = 0;
  let peakRainStation = null;
  let maxCapacityPct = 0;

  stations.forEach((station) => {
    const score = station.riskAnalysis?.riskScore || 0;
    totalRisk += score;

    const ror = station.currentTelemetry?.rateOfRise || 0;
    if (ror > maxRateOfRise) {
      maxRateOfRise = ror;
      maxRateStation = station;
    }

    const rain = station.currentTelemetry?.rainfallIntensity || 0;
    if (rain > peakRainfall) {
      peakRainfall = rain;
      peakRainStation = station;
    }

    const pct = station.currentTelemetry?.waterLevelPercentage || 0;
    if (pct > maxCapacityPct) {
      maxCapacityPct = pct;
    }
  });

  const avgBasinRisk = Math.round(totalRisk / Math.max(1, stations.length));

  let riskCategory = RISK_LEVELS.SAFE;
  if (avgBasinRisk >= 75 || criticalStations.length > 0) riskCategory = RISK_LEVELS.CRITICAL;
  else if (avgBasinRisk >= 55 || highRiskStations.length > 0) riskCategory = RISK_LEVELS.HIGH_RISK;
  else if (avgBasinRisk >= 35) riskCategory = RISK_LEVELS.WATCH;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Basin Risk Index */}
      <div className="app-card p-5 rounded-2xl bg-[#111114] border border-white/[0.08] hover:border-white/[0.14] transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-400">{t('overview.basinRiskIndex')}</span>
          <span className="inline-flex items-center space-x-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/[0.05] text-zinc-200">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: riskCategory.color }} />
            <span>{t(`risk.${riskCategory.label}`)}</span>
          </span>
        </div>

        <div className="mt-3 flex items-baseline space-x-1.5">
          <span className="text-3xl font-semibold tracking-tight tabular-nums text-white">
            {avgBasinRisk}
          </span>
          <span className="text-xs text-zinc-500">/ 100</span>
        </div>

        <div className="mt-4 w-full bg-white/[0.06] h-1.5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${avgBasinRisk}%`, backgroundColor: riskCategory.color }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
          <span>{t('overview.maxCapacity')}</span>
          <span className="font-mono text-zinc-300">{maxCapacityPct}%</span>
        </div>
      </div>

      {/* 2. Critical Flashpoints */}
      <div
        onClick={() => setActiveTab('alerts')}
        className="app-card p-5 rounded-2xl bg-[#111114] border border-white/[0.08] hover:border-white/[0.16] cursor-pointer transition group"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-400">{t('overview.atRiskStations')}</span>
          <div className={`p-1.5 rounded-lg ${criticalStations.length > 0 ? 'bg-rose-500/12 text-rose-400' : 'bg-white/[0.05] text-zinc-400'}`}>
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>

        <div className="mt-3 flex items-baseline space-x-1.5">
          <span className="text-3xl font-semibold tracking-tight tabular-nums text-white">
            {criticalStations.length + highRiskStations.length}
          </span>
          <span className="text-xs text-zinc-500">{t('overview.ofStations', { n: stations.length })}</span>
        </div>

        <div className="mt-4 flex items-center space-x-2 text-[11px]">
          <span className="px-2 py-0.5 rounded-md bg-rose-500/12 text-rose-400 font-medium">
            {criticalStations.length} {t('overview.critical')}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-amber-500/12 text-amber-400 font-medium">
            {highRiskStations.length} {t('overview.high')}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
          <span className="group-hover:text-blue-400 transition">{t('overview.activeAlerts')}</span>
          <span className="font-mono text-zinc-300">{activeAlerts.length}</span>
        </div>
      </div>

      {/* 3. Peak Rate of Rise */}
      <div className="app-card p-5 rounded-2xl bg-[#111114] border border-white/[0.08] hover:border-white/[0.14] transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-400">{t('overview.peakRateOfRise')}</span>
          <div className="p-1.5 rounded-lg bg-blue-500/12 text-blue-400">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>

        <div className="mt-3 flex items-baseline space-x-1.5">
          <span className="text-3xl font-semibold tracking-tight tabular-nums text-white">
            {maxRateOfRise > 0 ? `+${maxRateOfRise.toFixed(1)}` : maxRateOfRise.toFixed(1)}
          </span>
          <span className="text-xs text-zinc-500">cm/hr</span>
        </div>

        <div className="mt-4 text-xs text-zinc-300 truncate">
          {maxRateStation?.name || 'Basin Inflow'}
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs text-zinc-500">
          <span className="flex items-center space-x-1">
            <Activity className="w-3 h-3" />
            <span>{t('overview.flowVelocity')}</span>
          </span>
          <span className="font-mono text-zinc-300">
            {maxRateStation?.currentTelemetry?.flowVelocity?.toFixed(2) || '0.00'} m/s
          </span>
        </div>
      </div>

      {/* 4. Peak Precipitation */}
      <div className="app-card p-5 rounded-2xl bg-[#111114] border border-white/[0.08] hover:border-white/[0.14] transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-400">{t('overview.peakRainfall')}</span>
          <div className="p-1.5 rounded-lg bg-sky-500/12 text-sky-400">
            <CloudRain className="w-4 h-4" />
          </div>
        </div>

        <div className="mt-3 flex items-baseline space-x-1.5">
          <span className="text-3xl font-semibold tracking-tight tabular-nums text-white">
            {peakRainfall.toFixed(1)}
          </span>
          <span className="text-xs text-zinc-500">mm/hr</span>
        </div>

        <div className="mt-4 text-xs text-zinc-300 truncate">
          {peakRainStation?.name || 'Basin Catchment'}
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs text-zinc-500">
          <span>{t('overview.total24h')}</span>
          <span className="font-mono text-emerald-400">
            {peakRainStation?.currentTelemetry?.rainfall24h?.toFixed(1) || '0.0'} mm
          </span>
        </div>
      </div>
    </div>
  );
};
