import React, { useState, useEffect } from 'react';
import {
  Activity,
  LayoutDashboard,
  MapPin,
  Gauge,
  BrainCircuit,
  BellRing,
  Bell,
  FileText,
  TrendingUp,
  BarChart3,
  Cpu,
  History,
  Terminal,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  Waves,
  ChevronDown,
  X,
  Sliders
} from 'lucide-react';
import { useFloodData } from '../context/FloodDataContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export const Sidebar = ({ activeTab, setActiveTab, onOpenAdminPanel, isOpen = false, onClose }) => {
  const { alerts, stations, connectionMode } = useFloodData();
  const { user } = useAuth();
  const { t } = useLanguage();

  const activeAlertsCount = alerts.filter((a) => a.status === 'ACTIVE').length;
  const criticalCount = stations.filter((s) => s.riskAnalysis?.riskLevel === 'CRITICAL').length;
  const isAdmin =
    user?.role === 'Super Admin' ||
    user?.badge === 'ROOT-ADMIN' ||
    user?.permissions?.includes('*');

  const navGroups = [
    {
      id: 'monitor',
      label: 'Monitor',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'map', label: 'Flood Map', icon: MapPin, count: criticalCount > 0 ? criticalCount : null, danger: true },
        { id: 'telemetry', label: 'Live Sensors', icon: Gauge, count: stations.length },
        { id: 'alerts', label: 'Alerts', icon: BellRing, count: activeAlertsCount > 0 ? activeAlertsCount : null, danger: true }
      ]
    },
    {
      id: 'analytics',
      label: 'Analytics & AI',
      items: [
        { id: 'simulator', label: 'What-If Simulator', icon: Sliders },
        { id: 'ai', label: 'AI Risk Engine', icon: BrainCircuit },
        { id: 'analytics', label: 'Visualizations', icon: BarChart3 },
        { id: 'charts', label: 'Trends', icon: TrendingUp },
        { id: 'ml_test', label: 'ML Test Suite', icon: Sparkles }
      ]
    },
    {
      id: 'operations',
      label: 'Operations',
      items: [
        { id: 'notifications', label: 'Broadcasts', icon: Bell },
        { id: 'logs', label: 'Action Log', icon: FileText },
        { id: 'events', label: 'Archive & Export', icon: History }
      ]
    },
    {
      id: 'hardware',
      label: 'Hardware',
      items: [
        { id: 'hardware', label: 'Hardware Test', icon: Activity },
        { id: 'packets', label: 'Packet Stream', icon: Terminal },
        { id: 'devices', label: 'Gateways', icon: Cpu }
      ]
    },
    {
      id: 'support',
      label: 'Support',
      items: [
        { id: 'contact', label: 'Contact Us', icon: MessageSquare }
      ]
    }
  ];

  // Track which dropdown groups are expanded (Monitor open by default)
  const [openGroups, setOpenGroups] = useState({
    monitor: true,
    analytics: false,
    operations: false,
    hardware: false,
    support: true
  });

  // Automatically expand whichever group contains the active tab
  useEffect(() => {
    const activeGroup = navGroups.find((g) => g.items.some((item) => item.id === activeTab));
    if (activeGroup) {
      setOpenGroups((prev) => (prev[activeGroup.id] ? prev : { ...prev, [activeGroup.id]: true }));
    }
  }, [activeTab]);

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop overlay */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px] animate-fade-in"
      />

      {/* Slide-over Navigation Drawer */}
      <aside className="app-sidebar fixed inset-y-0 left-0 z-50 w-72 border-r border-white/[0.08] bg-[#0D0D10] flex flex-col justify-between shadow-2xl select-none animate-fade-in">
        {/* Brand Header + Close Button */}
        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="h-14 px-4 flex items-center justify-between border-b border-white/[0.06] shrink-0">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
                <Waves className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-sm tracking-tight text-white leading-tight truncate">
                  {t('brand')}
                </div>
                <div className="text-[11px] text-zinc-500 leading-tight truncate">
                  {t('navMenu')}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] transition"
              title="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

        {/* Collapsible Dropdown Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
          {navGroups.map((group) => {
            const isExpanded = !!openGroups[group.id];
            const hasActiveChild = group.items.some((i) => i.id === activeTab);

            return (
              <div key={group.id} className="rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                    hasActiveChild
                      ? 'text-zinc-200 bg-white/[0.03]'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
                  }`}
                >
                  <span>{t(`groups.${group.id}`)}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180 text-zinc-300' : ''
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="mt-0.5 ml-2 pl-2 border-l border-white/[0.07] space-y-0.5 py-0.5 animate-fade-in">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveTab(item.id)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] transition-colors ${
                            isActive
                              ? 'bg-white/[0.08] text-white font-medium'
                              : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5 min-w-0">
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                isActive ? 'text-blue-400' : 'text-zinc-500'
                              }`}
                            />
                            <span className="truncate">{t(`pages.${item.id}`)}</span>
                          </div>

                          {item.count !== undefined && item.count !== null && (
                            <span
                              className={`text-[11px] font-mono px-1.5 py-0.5 rounded-md ${
                                item.danger
                                  ? 'bg-rose-500/15 text-rose-400 font-medium'
                                  : 'text-zinc-500'
                              }`}
                            >
                              {item.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Minimal Bottom Status & Admin Switch */}
      <div className="p-3 border-t border-white/[0.06] space-y-2 shrink-0">
        {isAdmin && onOpenAdminPanel && (
          <button
            onClick={onOpenAdminPanel}
            className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium flex items-center justify-center space-x-2 transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t('navbar.adminPanel')}</span>
          </button>
        )}

        <div className="px-2.5 py-2 rounded-lg bg-white/[0.03] flex items-center justify-between text-[11px]">
          <div className="flex items-center space-x-2 text-zinc-400">
            <span
              className={`w-2 h-2 rounded-full ${
                connectionMode === 'BACKEND_SOCKET' ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span>{connectionMode === 'BACKEND_SOCKET' ? t('navbar.liveStream') : t('navbar.edgeMode')}</span>
          </div>
          <span className="font-mono text-zinc-500">{stations.length} {t('navbar.nodes')}</span>
        </div>
      </div>
    </aside>
    </>
  );
};
