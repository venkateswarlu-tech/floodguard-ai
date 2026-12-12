import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  MessageSquare,
  Volume2,
  VolumeX,
  Megaphone,
  LogOut,
  ChevronDown,
  Sun,
  Moon,
  Menu,
  Waves,
  LayoutDashboard,
  MapPin,
  Gauge,
  BellRing,
  BrainCircuit,
  BarChart3,
  TrendingUp,
  Sparkles,
  Bell,
  FileText,
  History,
  Activity,
  Terminal,
  Cpu,
  Search,
  Globe,
  AudioLines,
  Square,
  Check,
  Sliders
} from 'lucide-react';
import { useFloodData } from '../context/FloodDataContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { sirenEngine } from '../utils/acousticSiren';

const PAGE_GROUPS = [
  {
    group: 'Monitor',
    items: [
      { id: 'overview', label: 'Overview', desc: 'Basin KPIs, map & alerts', icon: LayoutDashboard },
      { id: 'map', label: 'Flood Map', desc: 'Interactive GIS hazard map', icon: MapPin },
      { id: 'telemetry', label: 'Live Sensors', desc: 'Real-time station readings', icon: Gauge },
      { id: 'alerts', label: 'Alerts', desc: 'Active emergency incidents', icon: BellRing }
    ]
  },
  {
    group: 'Analytics & AI',
    items: [
      { id: 'simulator', label: 'What-If Simulator', desc: 'Interactive barrage & rain sandbox', icon: Sliders },
      { id: 'ai', label: 'AI Risk Engine', desc: 'Forecasts & risk scoring', icon: BrainCircuit },
      { id: 'analytics', label: 'Visualizations', desc: 'Multi-station charts', icon: BarChart3 },
      { id: 'charts', label: 'Trends', desc: 'Historical hydrographs', icon: TrendingUp },
      { id: 'ml_test', label: 'ML Test Suite', desc: 'Model scenario validation', icon: Sparkles }
    ]
  },
  {
    group: 'Operations & Support',
    items: [
      { id: 'notifications', label: 'Broadcasts', desc: 'Push, siren & SMS dispatch', icon: Bell },
      { id: 'logs', label: 'Action Log', desc: 'Field response actions', icon: FileText },
      { id: 'events', label: 'Archive & Export', desc: 'Past flood events & JSON', icon: History },
      { id: 'contact', label: 'Contact Us', desc: 'Submit inquiry to Admin', icon: MessageSquare }
    ]
  },
  {
    group: 'Hardware',
    items: [
      { id: 'hardware', label: 'Hardware Test', desc: 'ESP32 & RPi diagnostics', icon: Activity },
      { id: 'packets', label: 'Packet Stream', desc: 'Raw IoT gateway packets', icon: Terminal },
      { id: 'devices', label: 'Gateways', desc: 'Battery, solar & LoRa health', icon: Cpu }
    ]
  }
];

const ALL_PAGES = PAGE_GROUPS.flatMap((g) => g.items);

export const Navbar = ({
  activeTab = 'overview',
  onSelectTab,
  onToggleSidebar,
  onOpenEvacuationModal,
  onOpenAdminPanel,
  onOpenContactUs
}) => {
  const { stations, alerts, scenario, setSoundEnabled } = useFloodData();
  const { user, logout, switchRole } = useAuth();
  const { lang, setLang, languages, t, isSpeaking, speakAlert, stopSpeaking, buildBasinVoiceSummary } = useLanguage();

  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isSirenMuted, setIsSirenMuted] = useState(sirenEngine.getMuted());
  const [isLightMode, setIsLightMode] = useState(() =>
    document.documentElement.classList.contains('light-theme')
  );

  const langDropdownRef = useRef(null);
  const userDropdownRef = useRef(null);

  useEffect(() => {
    if (isLightMode) {
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.remove('light-theme');
    }
  }, [isLightMode]);

  // Close dropdowns when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target)) {
        setShowLangMenu(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowLangMenu(false);
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleToggleSiren = () => {
    const muted = sirenEngine.toggleMute();
    setIsSirenMuted(muted);
    setSoundEnabled(!muted);
    if (!muted) {
      sirenEngine.playChime();
    }
  };

  const activeCritical = alerts.filter((a) => a.status === 'ACTIVE' && a.severity === 'CRITICAL').length;
  const activeHigh = alerts.filter((a) => a.status === 'ACTIVE' && a.severity === 'HIGH RISK').length;
  const isAdmin =
    user?.role === 'Super Admin' ||
    user?.badge === 'ROOT-ADMIN' ||
    user?.permissions?.includes('*');

  const currentPage = ALL_PAGES.find((p) => p.id === activeTab) || ALL_PAGES[0];

  let statusText = t('navbar.allClear');
  let statusDot = 'bg-emerald-400';
  if (activeCritical > 0) {
    statusText = `${activeCritical} ${t('navbar.critical')}`;
    statusDot = 'bg-rose-500';
  } else if (activeHigh > 0) {
    statusText = `${activeHigh} ${t('navbar.highRisk')}`;
    statusDot = 'bg-amber-400';
  }

  const handleVoiceBriefing = () => {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    const summary = buildBasinVoiceSummary(stations, alerts, scenario);
    speakAlert(summary);
  };

  const query = pageSearch.trim().toLowerCase();
  const filteredGroups = PAGE_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter(
      (item) =>
        !query ||
        item.label.toLowerCase().includes(query) ||
        item.desc.toLowerCase().includes(query) ||
        g.group.toLowerCase().includes(query)
    )
  })).filter((g) => g.items.length > 0);

  return (
    <header className="app-header h-14 border-b border-white/[0.07] bg-[#0D0D10]/85 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between z-30 sticky top-0">
      {/* Left: Hamburger Menu Icon (☰) + Brand + Current Page */}
      <div className="flex items-center space-x-3 min-w-0">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2 rounded-lg text-white hover:bg-white/[0.08] transition"
            title="Open navigation menu"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center space-x-2 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white">
            <Waves className="w-4 h-4" />
          </div>
          <span className="hidden sm:inline font-semibold text-sm text-white tracking-tight">
            {t('brand')}
          </span>
        </div>

        <span className="hidden sm:inline text-zinc-600">/</span>

        {/* Clean Static Page Title (Navigation handled by ☰ Drawer) */}
        <h1 className="text-sm font-semibold text-white tracking-tight truncate">
          {t(`pages.${currentPage.id}`)}
        </h1>

        <span className="hidden xl:inline text-xs text-zinc-500 truncate">
          {t(`pageDesc.${currentPage.id}`)}
        </span>

        <div className="hidden sm:inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.07] text-[11px] text-zinc-300 font-medium">
          <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
          <span>{statusText}</span>
        </div>
      </div>

      {/* Right: Language Switcher, Voice Alert & Clean Action Controls */}
      <div className="flex items-center space-x-2">
        {/* Multi-Language Dropdown Switcher with Chevron Symbol */}
        <div className="relative" ref={langDropdownRef}>
          <button
            type="button"
            onClick={() => setShowLangMenu((prev) => !prev)}
            className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-xs font-medium text-zinc-100 transition"
            title={t('navbar.selectLanguage')}
          >
            <Globe className="w-3.5 h-3.5 text-blue-400" />
            <span>{(languages.find((l) => l.code === lang) || languages[0]).label}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${
                showLangMenu ? 'rotate-180 text-white' : ''
              }`}
            />
          </button>

          {showLangMenu && (
            <div className="absolute right-0 top-full mt-2 w-52 bg-[#141418] border border-white/[0.1] rounded-xl shadow-2xl p-1.5 z-50 animate-fade-in">
              <div className="px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-wider text-zinc-500 border-b border-white/[0.07] mb-1">
                {t('navbar.selectLanguage')}
              </div>
              <div className="max-h-72 overflow-y-auto space-y-0.5">
                {languages.map((l) => {
                  const selected = lang === l.code;
                  return (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => {
                        setLang(l.code);
                        setShowLangMenu(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition ${
                        selected
                          ? 'bg-blue-600/20 text-white font-medium'
                          : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <span>{l.nativeName}</span>
                        {l.nativeName !== l.englishName && (
                          <span className="text-[11px] text-zinc-500">({l.englishName})</span>
                        )}
                      </div>
                      {selected && <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Live Voice Briefing Button (Speaks in EN / TE / HI) */}
        <button
          type="button"
          onClick={handleVoiceBriefing}
          className={`inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
            isSpeaking
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 animate-pulse'
              : 'bg-white/[0.05] hover:bg-white/[0.09] text-zinc-200 border-white/[0.08]'
          }`}
          title="Speak live flood status briefing in selected language"
        >
          {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <AudioLines className="w-3.5 h-3.5 text-blue-400" />}
          <span className="hidden lg:inline">{isSpeaking ? t('navbar.stopVoice') : t('navbar.voiceBrief')}</span>
        </button>

        {onOpenContactUs && activeTab !== 'contact' && (
          <button
            onClick={onOpenContactUs}
            className="hidden xl:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.06] transition"
          >
            <MessageSquare className="w-3.5 h-3.5 text-zinc-400" />
            <span>{t('navbar.contactUs')}</span>
          </button>
        )}

        <button
          onClick={() => onOpenEvacuationModal && onOpenEvacuationModal()}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/12 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition"
          title="Evacuation Broadcast"
        >
          <Megaphone className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t('navbar.broadcast')}</span>
        </button>

        {/* Light / Dark Mode Switch */}
        <button
          onClick={() => setIsLightMode((v) => !v)}
          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition"
          title={isLightMode ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {isLightMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        {/* Sound Mute Toggle */}
        <button
          onClick={handleToggleSiren}
          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition"
          title={!isSirenMuted ? 'Mute alert siren' : 'Unmute alert siren'}
        >
          {!isSirenMuted ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
        </button>

        {/* User Avatar Dropdown */}
        <div className="relative pl-1" ref={userDropdownRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center space-x-2 px-2 py-1 rounded-lg hover:bg-white/[0.06] transition"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center text-white font-semibold text-xs">
              {user?.name ? user.name[0] : 'O'}
            </div>
            <div className="hidden md:block text-left">
              <div className="text-xs font-medium text-zinc-100 leading-tight">
                {user?.name || 'Officer Vance'}
              </div>
              <div className="text-[10px] text-zinc-500 leading-tight">
                {user?.role || 'Commander'}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-60 bg-[#141418] border border-white/[0.1] rounded-xl shadow-2xl p-1.5 z-50">
              <div className="px-3 py-2 border-b border-white/[0.07]">
                <div className="font-semibold text-xs text-white">{user?.name}</div>
                <div className="text-[11px] text-zinc-400">{user?.email || user?.agency}</div>
              </div>

              <div className="py-1">
                <div className="text-[10px] font-medium text-zinc-500 px-3 py-1">Switch Account</div>
                {[
                  {
                    id: 'USR-001',
                    email: 'officer.vance@floodguard.gov',
                    name: 'Officer D. Vance',
                    role: 'Municipal Flood Commander',
                    agency: 'Vijayawada EOC',
                    badge: 'EOC-COMMAND-01'
                  },
                  {
                    id: 'USR-002',
                    email: 'engineer.chen@floodguard.gov',
                    name: 'Supervisor R. Chen',
                    role: 'Field Hydrology Engineer',
                    agency: 'Drainage Operations',
                    badge: 'FIELD-ENG-08'
                  },
                  {
                    id: 'USR-003',
                    email: 'dispatcher@floodguard.gov',
                    name: 'Public Safety Dispatcher',
                    role: 'Emergency Dispatcher',
                    agency: 'Civil Defense',
                    badge: 'DISPATCH-11'
                  },
                  {
                    id: 'USR-004',
                    email: 'admin@floodguard.gov',
                    name: 'System Administrator',
                    role: 'Super Admin',
                    agency: 'FloodGuard Infrastructure',
                    badge: 'ROOT-ADMIN',
                    permissions: ['*']
                  }
                ].map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      switchRole(preset);
                      setShowUserMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs rounded-lg flex items-center justify-between transition ${
                      user?.id === preset.id
                        ? 'bg-white/[0.08] text-white font-medium'
                        : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <span>{preset.name}</span>
                    {preset.badge === 'ROOT-ADMIN' && (
                      <span className="text-[10px] text-blue-400 font-medium">Admin</span>
                    )}
                  </button>
                ))}
              </div>

              <div className="border-t border-white/[0.07] pt-1">
                <button
                  onClick={() => {
                    logout();
                    setShowUserMenu(false);
                  }}
                  className="w-full flex items-center space-x-2 px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
