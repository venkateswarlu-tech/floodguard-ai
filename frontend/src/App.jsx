import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { useFloodData } from './context/FloodDataContext';
import { useLanguage } from './context/LanguageContext';
import { LoginPage } from './components/LoginPage';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { OverviewCards } from './components/OverviewCards';
import { GisMap } from './components/GisMap';
import { LiveTelemetryGrid } from './components/LiveTelemetryGrid';
import { AiRiskPanel } from './components/AiRiskPanel';
import { AlertPanel } from './components/AlertPanel';
import { ResponseLogModal } from './components/ResponseLogModal';
import { HistoricalCharts } from './components/HistoricalCharts';
import { DeviceHealthView } from './components/DeviceHealthView';
import { HistoricalEvents } from './components/HistoricalEvents';
import { StationDetailModal } from './components/StationDetailModal';
import { EvacuationBroadcastModal } from './components/EvacuationBroadcastModal';
import { IotPacketTerminal } from './components/IotPacketTerminal';
import { LiveHardwareTest } from './components/LiveHardwareTest';
import { MlTestcaseSuite } from './components/MlTestcaseSuite';
import { AdvancedDataVisualizations } from './components/AdvancedDataVisualizations';
import { NotificationCenter } from './components/NotificationCenter';
import { AiChatbotWidget } from './components/AiChatbotWidget';
import { ContactUs } from './components/ContactUs';
import { AdminPanel } from './components/AdminPanel';
import { InteractiveSimulator } from './components/InteractiveSimulator';

const getInitialRoute = () => {
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/admin')) return 'admin';
  return 'user';
};

const getInitialTab = () => {
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/contact')) return 'contact';
  return 'overview';
};

export const App = () => {
  const { user } = useAuth();
  const { stations, alerts } = useFloodData();
  const { t } = useLanguage();

  const [panelRoute, setPanelRoute] = useState(getInitialRoute); // 'user' | 'admin'
  const [activeTab, setActiveTab] = useState(getInitialTab);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Modals state
  const [detailStation, setDetailStation] = useState(null);
  const [responseModalData, setResponseModalData] = useState({ isOpen: false, station: null, alert: null });
  const [isEvacuationModalOpen, setIsEvacuationModalOpen] = useState(false);

  const navigateTo = (path, tab = null) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    if (path.startsWith('/admin')) {
      setPanelRoute('admin');
    } else {
      setPanelRoute('user');
      if (tab) {
        setActiveTab(tab);
      } else if (path.startsWith('/contact')) {
        setActiveTab('contact');
      }
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path.startsWith('/admin')) {
        setPanelRoute('admin');
      } else {
        setPanelRoute('user');
        if (path.startsWith('/contact')) {
          setActiveTab('contact');
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSetUserTab = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
    const targetPath = tabId === 'contact' ? '/contact' : '/user';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  };

  if (!user) {
    return (
      <LoginPage
        onLoginSuccess={() => {
          const path = window.location.pathname.toLowerCase();
          if (path.startsWith('/admin')) {
            setPanelRoute('admin');
          } else {
            setPanelRoute('user');
            setActiveTab(path.startsWith('/contact') ? 'contact' : 'overview');
          }
        }}
      />
    );
  }

  // Separate Admin Panel Route (/admin) — connected to User Panel (/user, /contact)
  if (panelRoute === 'admin') {
    return (
      <>
        <AdminPanel
          onNavigateToUserPanel={(tab = 'overview') =>
            navigateTo(tab === 'contact' ? '/contact' : '/user', tab)
          }
          onOpenEvacuationModal={() => setIsEvacuationModalOpen(true)}
        />
        <EvacuationBroadcastModal
          isOpen={isEvacuationModalOpen}
          onClose={() => setIsEvacuationModalOpen(false)}
        />
      </>
    );
  }

  const handleOpenDetail = (station) => {
    setDetailStation(station);
  };

  const handleOpenResponseLog = (station, alert = null) => {
    setResponseModalData({
      isOpen: true,
      station: station || stations[0],
      alert
    });
  };

  const handleCloseResponseLog = () => {
    setResponseModalData({ isOpen: false, station: null, alert: null });
  };

  return (
    <div className="app-shell h-screen bg-[#09090B] text-zinc-100 flex overflow-hidden font-sans selection:bg-blue-500/30 selection:text-blue-100">
      {/* Slide-Over Hamburger Navigation Drawer */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleSetUserTab}
        onOpenAdminPanel={() => {
          setSidebarOpen(false);
          navigateTo('/admin');
        }}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Right Column: Minimal Top Navbar + Breathable Scrollable Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar
          activeTab={activeTab}
          onSelectTab={handleSetUserTab}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          onOpenEvacuationModal={() => setIsEvacuationModalOpen(true)}
          onOpenAdminPanel={() => navigateTo('/admin')}
          onOpenContactUs={() => navigateTo('/contact', 'contact')}
        />

        {/* Dynamic Main Workspace */}
        <main className="flex-1 p-5 lg:p-7 overflow-y-auto">
          <div className="max-w-[1520px] mx-auto space-y-6">
          {/* 1. Command Center / Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              {/* KPIs & Critical Rates */}
              <OverviewCards setActiveTab={handleSetUserTab} />

              {/* Central 2-Column GIS & Incident Alert Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[500px]">
                {/* Left GIS Map (7 cols) */}
                <div className="lg:col-span-7 h-[500px]">
                  <GisMap
                    onOpenStationDetail={handleOpenDetail}
                    onOpenResponseLog={handleOpenResponseLog}
                  />
                </div>

                {/* Right Alert & AI Quick Panel (5 cols) */}
                <div className="lg:col-span-5 h-[500px] overflow-y-auto space-y-4">
                  <AlertPanel onOpenResponseLog={handleOpenResponseLog} />
                </div>
              </div>

              {/* Interactive Live Weather, Storm Scenario & What-If Simulator */}
              <InteractiveSimulator />

              {/* Live Sensor Telemetry Cards */}
              <div className="pt-1 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-sm text-zinc-200 tracking-tight">
                    {t('overview.liveBasinSensors')}
                  </h2>
                  <button
                    onClick={() => handleSetUserTab('telemetry')}
                    className="text-xs text-blue-400 hover:text-blue-300 font-medium transition"
                  >
                    {t('overview.viewAll')} →
                  </button>
                </div>
                <LiveTelemetryGrid
                  onOpenStationDetail={handleOpenDetail}
                  onOpenResponseLog={handleOpenResponseLog}
                />
              </div>
            </div>
          )}

          {/* Live Hardware Test Tab */}
          {activeTab === 'hardware' && (
            <div className="animate-fade-in space-y-4">
              <LiveHardwareTest />
            </div>
          )}

          {/* Machine Learning Testcase Suite Tab */}
          {activeTab === 'ml_test' && (
            <div className="animate-fade-in space-y-4">
              <MlTestcaseSuite />
            </div>
          )}

          {/* Advanced Visualizations Tab */}
          {activeTab === 'analytics' && (
            <div className="animate-fade-in space-y-4">
              <AdvancedDataVisualizations />
            </div>
          )}

          {/* Emergency Alarm Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="animate-fade-in space-y-4">
              <NotificationCenter />
            </div>
          )}

          {/* 2. Full GIS Flood Hazard Map Tab */}
          {activeTab === 'map' && (
            <div className="space-y-4 h-[calc(100vh-6.5rem)] flex flex-col animate-fade-in">
              <div className="flex-1 min-h-[520px]">
                <GisMap
                  onOpenStationDetail={handleOpenDetail}
                  onOpenResponseLog={handleOpenResponseLog}
                />
              </div>
            </div>
          )}

          {/* 3. Live Telemetry Grid Tab */}
          {activeTab === 'telemetry' && (
            <div className="animate-fade-in space-y-4">
              <LiveTelemetryGrid
                onOpenStationDetail={handleOpenDetail}
                onOpenResponseLog={handleOpenResponseLog}
              />
            </div>
          )}

          {/* 4. IoT Gateway Packet Terminal Tab */}
          {activeTab === 'packets' && (
            <div className="animate-fade-in space-y-4">
              <IotPacketTerminal />
            </div>
          )}

          {/* 5. AI Risk Assessment & Forecasting Tab */}
          {activeTab === 'ai' && (
            <div className="animate-fade-in space-y-4">
              <AiRiskPanel
                onOpenStationDetail={handleOpenDetail}
                onOpenResponseLog={handleOpenResponseLog}
              />
            </div>
          )}

          {/* 5b. Dedicated Interactive Flood Simulator Tab */}
          {activeTab === 'simulator' && (
            <div className="animate-fade-in space-y-4">
              <InteractiveSimulator />
            </div>
          )}

          {/* 6. Alerts & Incidents Tab */}
          {activeTab === 'alerts' && (
            <div className="animate-fade-in">
              <AlertPanel onOpenResponseLog={handleOpenResponseLog} />
            </div>
          )}

          {/* 7. Response Log Tab */}
          {activeTab === 'logs' && (
            <div className="animate-fade-in">
              <HistoricalEvents />
            </div>
          )}

          {/* 8. Historical Analytics Charts Tab */}
          {activeTab === 'charts' && (
            <div className="animate-fade-in">
              <HistoricalCharts />
            </div>
          )}

          {/* 9. IoT Hardware Health Tab */}
          {activeTab === 'devices' && (
            <div className="animate-fade-in">
              <DeviceHealthView />
            </div>
          )}

          {/* 10. Historical Archive & Report Exporter Tab */}
          {activeTab === 'events' && (
            <div className="animate-fade-in">
              <HistoricalEvents />
            </div>
          )}

          {/* 11. User Panel Contact Us & Support Tab (/contact) */}
          {activeTab === 'contact' && (
            <div className="animate-fade-in">
              <ContactUs />
            </div>
          )}
          </div>
        </main>
      </div>

      {/* Deep-Dive Station Detail Modal */}
      {detailStation && (
        <StationDetailModal
          station={detailStation}
          onClose={() => setDetailStation(null)}
          onOpenResponseLog={(station) => {
            setDetailStation(null);
            handleOpenResponseLog(station);
          }}
        />
      )}

      {/* Emergency Response Action Logging Modal */}
      <ResponseLogModal
        isOpen={responseModalData.isOpen}
        onClose={handleCloseResponseLog}
        defaultStation={responseModalData.station}
        defaultAlert={responseModalData.alert}
      />

      {/* Civil Defense Evacuation Directive Broadcast Modal */}
      <EvacuationBroadcastModal
        isOpen={isEvacuationModalOpen}
        onClose={() => setIsEvacuationModalOpen(false)}
      />

      {/* Floating FloodGuard AI Assistant Chatbot Widget */}
      <AiChatbotWidget />
    </div>
  );
};

export default App;
