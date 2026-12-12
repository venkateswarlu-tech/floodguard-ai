import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  Sliders,
  CloudRain,
  Waves,
  Gauge,
  RefreshCw,
  Play,
  RotateCcw,
  Thermometer,
  Wind,
  Droplets,
  Zap,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from 'recharts';
import { useFloodData } from '../context/FloodDataContext';
import { SCENARIOS } from '../utils/constants';

export const InteractiveSimulator = ({ compact = false }) => {
  const { stations, scenario, changeScenario } = useFloodData();

  const [selectedStationId, setSelectedStationId] = useState(stations[0]?.id || 'ST-001');
  const activeStation = stations.find((s) => s.id === selectedStationId) || stations[0];

  // Interactive "What-If" Sliders
  const [rainInput, setRainInput] = useState(25);
  const [barrageCusecs, setBarrageCusecs] = useState(465); // in thousands (K cusecs)
  const [pumpEfficiency, setPumpEfficiency] = useState(75); // % drainage pump capacity
  const [injectStatus, setInjectStatus] = useState(null);
  const [isInjecting, setIsInjecting] = useState(false);

  // Live Weather State (OpenWeatherMap backend or Open-Meteo live fallback)
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const loadLiveWeather = async () => {
    setWeatherLoading(true);
    try {
      const res = await axios.get('/api/telemetry/weather').catch(() => null);
      if (res?.data?.data?.live) {
        setWeather(res.data.data);
        setWeatherLoading(false);
        return;
      }
      // Fallback to free live Open-Meteo API for Vijayawada (16.5062, 80.6480)
      const omRes = await fetch(
        'https://api.open-meteo.com/v1/forecast?latitude=16.5062&longitude=80.6480&current=temperature_2m,relative_humidity_2m,rain,wind_speed_10m'
      );
      if (omRes.ok) {
        const om = await omRes.json();
        const cur = om.current || {};
        setWeather({
          live: true,
          provider: 'Open-Meteo Live',
          city: 'Vijayawada',
          tempC: cur.temperature_2m ?? 29.4,
          humidity: cur.relative_humidity_2m ?? 72,
          windSpeedMs: cur.wind_speed_10m ? Number((cur.wind_speed_10m / 3.6).toFixed(1)) : 3.2,
          rainfall1hMm: cur.rain ?? 0,
          condition: (cur.rain ?? 0) > 2 ? 'Rain' : 'Cloudy / Clear',
          fetchedAt: new Date().toISOString()
        });
      }
    } catch {
      // Keep previous weather if offline
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    loadLiveWeather();
  }, []);

  // Sync slider defaults when user switches station
  const handleSelectStation = (id) => {
    setSelectedStationId(id);
    const st = stations.find((s) => s.id === id);
    if (st) {
      setRainInput(Math.round(st.currentTelemetry?.rainfallIntensity || 15));
    }
  };

  // Real-time Hydrological Simulation Math
  const simResult = useMemo(() => {
    if (!activeStation) return null;
    const baseLevel = activeStation.currentTelemetry?.waterLevel || 2.5;
    const warning = activeStation.dangerThresholds?.warning || 3.5;
    const critical = activeStation.dangerThresholds?.critical || 4.8;
    const maxCap = activeStation.dangerThresholds?.maxCapacity || critical * 1.15;

    const barrageFactor = (barrageCusecs - 300) / 350; // extra pressure above 300K cusecs
    const rainFactor = rainInput / 45;
    const pumpMitigation = (pumpEfficiency / 100) * 0.45;

    const netRateCmHr = Math.max(
      -18,
      Math.round((rainFactor * 18 + barrageFactor * 14 - pumpMitigation * 22) * 10) / 10
    );

    const h1 = Math.max(0.3, Math.min(maxCap, Number((baseLevel + (netRateCmHr / 100) * 1.0).toFixed(2))));
    const h3 = Math.max(0.3, Math.min(maxCap, Number((baseLevel + (netRateCmHr / 100) * 2.6).toFixed(2))));
    const h6 = Math.max(0.3, Math.min(maxCap, Number((baseLevel + (netRateCmHr / 100) * 4.4).toFixed(2))));

    const peakSim = Math.max(h1, h3, h6);
    const score = Math.min(
      100,
      Math.max(
        5,
        Math.round((peakSim / critical) * 65 + Math.max(0, netRateCmHr) * 1.1 + rainInput * 0.18)
      )
    );

    let risk = 'SAFE';
    if (score >= 80 || peakSim >= critical) risk = 'CRITICAL';
    else if (score >= 60 || peakSim >= warning * 1.15) risk = 'HIGH RISK';
    else if (score >= 38 || peakSim >= warning) risk = 'WATCH';

    let crestEta = 'No breach projected';
    if (netRateCmHr > 1 && baseLevel < critical) {
      const hrs = (critical - baseLevel) / (netRateCmHr / 100);
      crestEta = hrs <= 12 ? (hrs < 1 ? `${Math.round(hrs * 60)} mins` : `${hrs.toFixed(1)} hrs`) : '> 12 hrs';
    } else if (baseLevel >= critical) {
      crestEta = 'Currently above critical';
    }

    const chartData = [
      { horizon: 'Now', live: baseLevel, simulated: baseLevel },
      { horizon: '+1h', live: activeStation.riskAnalysis?.forecast?.forecast1h || baseLevel, simulated: h1 },
      { horizon: '+3h', live: activeStation.riskAnalysis?.forecast?.forecast3h || baseLevel, simulated: h3 },
      { horizon: '+6h', live: activeStation.riskAnalysis?.forecast?.forecast6h || baseLevel, simulated: h6 }
    ];

    return { netRateCmHr, h1, h3, h6, peakSim, score, risk, crestEta, warning, critical, chartData };
  }, [activeStation, rainInput, barrageCusecs, pumpEfficiency]);

  const handleReset = () => {
    setRainInput(Math.round(activeStation?.currentTelemetry?.rainfallIntensity || 15));
    setBarrageCusecs(465);
    setPumpEfficiency(75);
    setInjectStatus(null);
  };

  const handleInjectToLive = async () => {
    if (!activeStation || !simResult) return;
    setIsInjecting(true);
    setInjectStatus(null);
    try {
      await axios.post('/api/telemetry/ingest', {
        stationId: activeStation.id,
        waterLevel: simResult.h1,
        rainfallIntensity: rainInput,
        flowVelocity: Number((1.2 + barrageCusecs / 400).toFixed(2))
      });
      setInjectStatus(`Injected simulated surge (${simResult.h1}m, ${rainInput}mm/h) into ${activeStation.id}`);
      setTimeout(() => setInjectStatus(null), 4000);
    } catch {
      setInjectStatus('Backend offline — simulation preview active locally');
    } finally {
      setIsInjecting(false);
    }
  };

  const riskBadgeClass = (risk) => {
    if (risk === 'CRITICAL') return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
    if (risk === 'HIGH RISK') return 'bg-orange-500/15 text-orange-400 border-orange-500/30';
    if (risk === 'WATCH') return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
  };

  return (
    <div className="space-y-4">
      {/* Live Weather + Scenario Quick Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Live Vijayawada Weather Card */}
        <div className="app-card lg:col-span-5 p-4 rounded-2xl bg-[#111114] border border-white/[0.08] flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CloudRain className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-semibold text-white">Live Vijayawada Weather</span>
              {weather?.live && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/12 text-emerald-400">
                  {weather.provider}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={loadLiveWeather}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition"
              title="Refresh live weather"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <div className="text-[10px] text-zinc-500 flex items-center space-x-1">
                <Thermometer className="w-3 h-3 text-amber-400" />
                <span>Temp</span>
              </div>
              <div className="font-mono font-semibold text-white mt-1">
                {weather?.tempC !== undefined ? `${weather.tempC}°C` : '--'}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <div className="text-[10px] text-zinc-500 flex items-center space-x-1">
                <Droplets className="w-3 h-3 text-sky-400" />
                <span>Rain 1h</span>
              </div>
              <div className="font-mono font-semibold text-sky-300 mt-1">
                {weather?.rainfall1hMm !== undefined ? `${weather.rainfall1hMm} mm` : '--'}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <div className="text-[10px] text-zinc-500 flex items-center space-x-1">
                <Wind className="w-3 h-3 text-teal-400" />
                <span>Wind</span>
              </div>
              <div className="font-mono font-semibold text-white mt-1">
                {weather?.windSpeedMs !== undefined ? `${weather.windSpeedMs} m/s` : '--'}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <div className="text-[10px] text-zinc-500">Humidity</div>
              <div className="font-mono font-semibold text-white mt-1">
                {weather?.humidity !== undefined ? `${weather.humidity}%` : '--'}
              </div>
            </div>
          </div>
        </div>

        {/* 1-Click Live Basin Scenario Switcher */}
        <div className="app-card lg:col-span-7 p-4 rounded-2xl bg-[#111114] border border-white/[0.08] flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-blue-400" />
              <span className="text-xs font-semibold text-white">Live Storm Scenario Control</span>
            </div>
            <span className="text-[11px] font-mono text-zinc-400">Active: {scenario}</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {SCENARIOS.map((sc) => {
              const active = scenario === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => changeScenario(sc.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                    active
                      ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                      : 'bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border-white/[0.08]'
                  }`}
                  title={sc.desc}
                >
                  {sc.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Interactive "What-If" Barrage & Rain Sandbox */}
      <div className="app-card p-5 rounded-2xl bg-[#111114] border border-white/[0.08] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.07] pb-3.5">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-blue-600/15 border border-blue-500/25 text-blue-400">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-white">
                Interactive What-If Flood & Barrage Simulator
              </h3>
              <p className="text-[11px] text-zinc-400">
                Drag sliders to test how rainfall, Prakasam Barrage discharge, and pump drainage affect water levels in real time.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <select
              value={selectedStationId}
              onChange={(e) => handleSelectStation(e.target.value)}
              className="bg-white/[0.05] border border-white/[0.1] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
            >
              {stations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleReset}
              className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-zinc-300 transition"
              title="Reset sliders"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: 3 Interactive Sliders (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Slider 1: Rainfall */}
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300 font-medium flex items-center space-x-1.5">
                  <CloudRain className="w-3.5 h-3.5 text-sky-400" />
                  <span>Rainfall Intensity</span>
                </span>
                <span className="font-mono font-semibold text-sky-300">{rainInput} mm/hr</span>
              </div>
              <input
                type="range"
                min="0"
                max="120"
                value={rainInput}
                onChange={(e) => setRainInput(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>

            {/* Slider 2: Barrage Outflow */}
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300 font-medium flex items-center space-x-1.5">
                  <Waves className="w-3.5 h-3.5 text-blue-400" />
                  <span>Prakasam Barrage Outflow</span>
                </span>
                <span className="font-mono font-semibold text-blue-300">{barrageCusecs}K Cusecs</span>
              </div>
              <input
                type="range"
                min="50"
                max="900"
                step="5"
                value={barrageCusecs}
                onChange={(e) => setBarrageCusecs(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>

            {/* Slider 3: Drainage Pump Capacity */}
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300 font-medium flex items-center space-x-1.5">
                  <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Drainage & Pump Mitigation</span>
                </span>
                <span className="font-mono font-semibold text-emerald-300">{pumpEfficiency}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={pumpEfficiency}
                onChange={(e) => setPumpEfficiency(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                disabled={isInjecting}
                onClick={handleInjectToLive}
                className="flex-1 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-medium flex items-center justify-center space-x-1.5 transition"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isInjecting ? 'Applying...' : 'Push Simulated Reading to Live Backend'}</span>
              </button>
            </div>

            {injectStatus && (
              <div className="px-3 py-2 rounded-xl bg-emerald-500/12 border border-emerald-500/25 text-emerald-300 text-[11px] flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{injectStatus}</span>
              </div>
            )}
          </div>

          {/* Right: Live Simulated Outcomes & Projection Curve (7 cols) */}
          {simResult && (
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <div className="text-[11px] text-zinc-400">Simulated Risk</div>
                  <div className="mt-1 flex items-center space-x-2">
                    <span className="text-xl font-semibold font-mono text-white">{simResult.score}</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full border ${riskBadgeClass(simResult.risk)}`}>
                      {simResult.risk}
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <div className="text-[11px] text-zinc-400">Net Rise Rate</div>
                  <div className={`text-xl font-semibold font-mono mt-1 ${simResult.netRateCmHr > 10 ? 'text-rose-400' : 'text-white'}`}>
                    {simResult.netRateCmHr > 0 ? `+${simResult.netRateCmHr}` : simResult.netRateCmHr} cm/h
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <div className="text-[11px] text-zinc-400">+6h Projected Peak</div>
                  <div className="text-xl font-semibold font-mono text-sky-300 mt-1">{simResult.h6} m</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <div className="text-[11px] text-zinc-400">Critical ETA</div>
                  <div className="text-sm font-semibold font-mono text-amber-300 mt-1.5 flex items-center space-x-1">
                    {simResult.risk === 'CRITICAL' && <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                    <span className="truncate">{simResult.crestEta}</span>
                  </div>
                </div>
              </div>

              {!compact && (
                <div className="h-52 w-full p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={simResult.chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="horizon" stroke="#71717a" fontSize={11} />
                      <YAxis stroke="#71717a" fontSize={11} domain={[0, 'auto']} unit="m" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#18181b',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '10px',
                          fontSize: '12px'
                        }}
                      />
                      <ReferenceLine y={simResult.critical} stroke="#ef4444" strokeDasharray="4 4" label={{ value: 'Critical', fill: '#ef4444', fontSize: 10 }} />
                      <Area type="monotone" dataKey="live" name="Live Baseline (m)" stroke="#64748b" fill="#64748b" fillOpacity={0.12} strokeWidth={2} />
                      <Area type="monotone" dataKey="simulated" name="Simulated What-If (m)" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.22} strokeWidth={2.5} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
