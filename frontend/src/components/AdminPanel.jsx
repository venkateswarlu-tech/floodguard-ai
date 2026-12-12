import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import {
  ShieldCheck,
  ShieldAlert,
  LayoutDashboard,
  MessageSquare,
  Users,
  Sliders,
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  Trash2,
  Send,
  Database,
  Cpu,
  Radio,
  BellRing,
  LogOut,
  Lock,
  Search,
  RefreshCw,
  Megaphone,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFloodData } from '../context/FloodDataContext';
import { SCENARIOS } from '../utils/constants';

export const AdminPanel = ({ onNavigateToUserPanel, onOpenEvacuationModal }) => {
  const { user, login, logout } = useAuth();
  const { stations, alerts, responseLogs, scenario, changeScenario } = useFloodData();

  const isAdmin =
    user?.role === 'Super Admin' ||
    user?.badge === 'ROOT-ADMIN' ||
    user?.permissions?.includes('*');

  const [adminTab, setAdminTab] = useState('overview'); // 'overview' | 'inbox' | 'controls' | 'users'
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [health, setHealth] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAdminData = async () => {
    try {
      const [contactRes, healthRes, usersRes] = await Promise.all([
        axios.get('/api/contact').catch(() => null),
        axios.get('/api/health').catch(() => null),
        axios.get('/api/auth/users/presets').catch(() => null)
      ]);
      if (contactRes?.data?.success) setContacts(contactRes.data.data || []);
      if (healthRes?.data) setHealth(healthRes.data);
      if (usersRes?.data?.success) setUsersList(usersRes.data.data || []);
    } catch {
      // Safe fallback
    }
  };

  useEffect(() => {
    if (!isAdmin) return;
    fetchAdminData();

    const apiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '') || undefined;
    const socket = io(apiUrl, { transports: ['websocket', 'polling'], reconnectionAttempts: 2 });

    socket.on('contact:new', (ticket) => {
      setContacts((prev) => (prev.some((c) => c.id === ticket.id) ? prev : [ticket, ...prev]));
      showToast(`New Contact Us inquiry from ${ticket.name}: "${ticket.subject}"`);
    });
    socket.on('contact:updated', (updated) => {
      setContacts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    });
    socket.on('contact:deleted', ({ id }) => {
      setContacts((prev) => prev.filter((c) => c.id !== id));
    });

    return () => socket.disconnect();
  }, [isAdmin]);

  // Access Gate if non-admin visits /admin
  if (!isAdmin) {
    return (
      <div className="app-shell min-h-screen bg-[#09090B] text-zinc-100 flex items-center justify-center p-6">
        <div className="app-card max-w-sm w-full p-7 rounded-2xl bg-[#111114] border border-white/[0.08] shadow-2xl space-y-5 text-center">
          <div className="w-12 h-12 mx-auto rounded-xl bg-blue-500/12 border border-blue-500/25 flex items-center justify-center">
            <Lock className="w-5 h-5 text-blue-400" />
          </div>
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono text-zinc-500">/admin</span>
            <h1 className="text-lg font-semibold text-white">Admin Access Required</h1>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Signed in as <span className="text-zinc-200 font-medium">{user?.name}</span> ({user?.role}). Switch to Super Admin to access the Admin Panel.
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              onClick={() => login('admin@floodguard.gov', 'password123')}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs flex items-center justify-center space-x-2 transition"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Continue as Super Admin</span>
            </button>
            <button
              onClick={() => onNavigateToUserPanel('overview')}
              className="w-full py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-zinc-200 font-medium text-xs flex items-center justify-center space-x-2 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to User Panel</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const openContactsCount = contacts.filter((c) => c.status === 'OPEN').length;
  const activeAlertsCount = alerts.filter((a) => a.status === 'ACTIVE').length;
  const criticalStationsCount = stations.filter((s) => s.riskAnalysis?.riskLevel === 'CRITICAL').length;

  const filteredContacts = contacts.filter((c) => {
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      c.name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.subject?.toLowerCase().includes(q) ||
      c.message?.toLowerCase().includes(q) ||
      c.id?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleUpdateTicket = async (ticketId, status) => {
    setSavingId(ticketId);
    try {
      const replyText = replyDrafts[ticketId];
      const payload = { status, repliedBy: user?.name || 'System Administrator' };
      if (replyText !== undefined && replyText.trim() !== '') {
        payload.adminReply = replyText.trim();
      }
      const res = await axios.patch(`/api/contact/${ticketId}`, payload);
      if (res.data?.success) {
        setContacts((prev) => prev.map((c) => (c.id === ticketId ? res.data.data : c)));
        showToast(`Updated ${ticketId} → ${status}`);
      }
    } catch {
      showToast('Failed to update ticket');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    try {
      await axios.delete(`/api/contact/${ticketId}`);
      setContacts((prev) => prev.filter((c) => c.id !== ticketId));
      showToast(`Deleted ticket ${ticketId}`);
    } catch {
      showToast('Failed to delete ticket');
    }
  };

  const adminNavItems = [
    { id: 'overview', label: 'Admin Overview', icon: LayoutDashboard, badge: null },
    {
      id: 'inbox',
      label: 'Contact Us Inbox',
      icon: MessageSquare,
      badge: openContactsCount > 0 ? `${openContactsCount} Open` : `${contacts.length}`,
      badgeClass: openContactsCount > 0 ? 'bg-rose-950 text-rose-300 border-rose-500/50 animate-pulse' : 'bg-slate-800 text-slate-300 border-slate-700'
    },
    { id: 'controls', label: 'Basin & Scenario Controls', icon: Sliders, badge: scenario },
    { id: 'users', label: 'Users & Panel Access', icon: Users, badge: `${usersList.length || 4} Roles` }
  ];

  const statusPill = (status) => {
    if (status === 'RESOLVED') return 'bg-emerald-950 text-emerald-300 border-emerald-500/40';
    if (status === 'IN_PROGRESS') return 'bg-cyan-950 text-cyan-300 border-cyan-500/40';
    return 'bg-amber-950 text-amber-300 border-amber-500/40';
  };

  const priorityPill = (priority) => {
    if (priority === 'URGENT') return 'bg-rose-950 text-rose-300 border-rose-500/40';
    if (priority === 'HIGH') return 'bg-orange-950 text-orange-300 border-orange-500/40';
    return 'bg-slate-800 text-slate-300 border-slate-700';
  };

  return (
    <div className="app-shell h-screen bg-[#09090B] text-zinc-100 flex overflow-hidden font-sans">
      {/* Slide-Over Admin Hamburger Drawer */}
      {adminMenuOpen && (
        <>
          <div
            onClick={() => setAdminMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px] animate-fade-in"
          />
          <aside className="app-sidebar fixed inset-y-0 left-0 z-50 w-72 border-r border-white/[0.08] bg-[#0D0D10] flex flex-col justify-between shadow-2xl animate-fade-in">
            <div className="flex flex-col flex-1 overflow-hidden">
              <div className="h-14 px-4 flex items-center justify-between border-b border-white/[0.06]">
                <div className="flex items-center space-x-2.5">
                  <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-white leading-tight">FloodGuard</div>
                    <div className="text-[11px] text-indigo-400 leading-tight font-medium">Admin Console</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAdminMenuOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
                <div className="space-y-0.5">
                  <div className="px-2.5 pb-1.5 text-[11px] font-medium text-zinc-500">Administration</div>
                  {adminNavItems.map((item) => {
                    const Icon = item.icon;
                    const active = adminTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setAdminTab(item.id);
                          setAdminMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] transition ${
                          active
                            ? 'bg-white/[0.08] text-white font-medium'
                            : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <Icon className={`w-4 h-4 ${active ? 'text-indigo-400' : 'text-zinc-500'}`} />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[11px] font-mono text-zinc-400">{item.badge}</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-0.5">
                  <div className="px-2.5 pb-1.5 text-[11px] font-medium text-zinc-500">User Panel Views</div>
                  {[
                    { tab: 'overview', label: 'Overview', route: '/user' },
                    { tab: 'map', label: 'Flood Map', route: '/user' },
                    { tab: 'contact', label: 'Contact Us', route: '/contact' },
                    { tab: 'alerts', label: 'Alerts', route: '/user' }
                  ].map((link) => (
                    <button
                      key={link.tab}
                      onClick={() => {
                        setAdminMenuOpen(false);
                        onNavigateToUserPanel(link.tab);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] text-zinc-400 hover:text-white hover:bg-white/[0.04] transition"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="w-3 h-3 text-zinc-600" />
                    </button>
                  ))}
                </div>
              </nav>
            </div>

            <div className="p-3 border-t border-white/[0.06] space-y-2">
              <button
                onClick={() => {
                  setAdminMenuOpen(false);
                  onNavigateToUserPanel('overview');
                }}
                className="w-full py-2 px-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-white text-xs font-medium flex items-center justify-center space-x-2 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open User Panel</span>
              </button>
              <div className="px-2.5 py-1.5 flex items-center justify-between text-[11px] text-zinc-500">
                <span>MongoDB</span>
                <span className={`font-mono ${health?.database?.connected ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {health?.database?.connected ? 'Connected' : 'In-Memory'}
                </span>
              </div>
            </div>
          </aside>
        </>
      )}

      {/* Full-Width Admin Column: Top Bar with ☰ Hamburger + Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="app-header h-14 border-b border-white/[0.07] bg-[#0D0D10]/85 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setAdminMenuOpen(true)}
              className="p-2 rounded-lg text-white hover:bg-white/[0.08] transition"
              title="Open admin menu"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="font-semibold text-sm text-white">Admin</span>
            </div>
            <span className="text-zinc-600">/</span>
            <h1 className="text-[14px] font-medium text-zinc-200 tracking-tight">
              {adminNavItems.find((i) => i.id === adminTab)?.label || 'Admin Overview'}
            </h1>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onNavigateToUserPanel('overview')}
              className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-100 text-xs font-medium inline-flex items-center space-x-1.5 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">User Panel</span>
            </button>
            <button
              onClick={() => onOpenEvacuationModal && onOpenEvacuationModal()}
              className="hidden sm:inline-flex px-3 py-1.5 rounded-lg bg-rose-500/12 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 text-xs font-medium items-center space-x-1.5 transition"
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Broadcast</span>
            </button>

            <button
              onClick={fetchAdminData}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={logout}
              className="px-3 py-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-white/[0.06] text-xs font-medium flex items-center space-x-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        {/* Live Toast */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#18181B] border border-white/[0.12] text-zinc-100 text-xs font-medium shadow-2xl flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toast}</span>
          </div>
        )}

        {/* Admin Dynamic Main Area */}
        <main className="flex-1 p-6 lg:p-7 overflow-y-auto">
          <div className="max-w-[1440px] mx-auto space-y-6">
          {/* TAB 1: ADMIN OVERVIEW */}
          {adminTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              {/* Top KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
                  <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                    <span>OPEN CONTACT TICKETS</span>
                    <MessageSquare className="w-4 h-4 text-violet-400" />
                  </div>
                  <div className="text-2xl font-extrabold text-white">{openContactsCount}</div>
                  <div className="text-[11px] text-slate-400">{contacts.length} total messages in MongoDB</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
                  <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                    <span>ACTIVE ALERTS</span>
                    <BellRing className="w-4 h-4 text-rose-400" />
                  </div>
                  <div className="text-2xl font-extrabold text-rose-400">{activeAlertsCount}</div>
                  <div className="text-[11px] text-slate-400">{criticalStationsCount} critical basin stations</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
                  <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                    <span>DATABASE STATUS</span>
                    <Database className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-lg font-extrabold text-emerald-400">
                    {health?.database?.connected ? 'MongoDB Live' : 'In-Memory'}
                  </div>
                  <div className="text-[11px] text-slate-400">{responseLogs.length} response logs synced</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
                  <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                    <span>ACTIVE SCENARIO</span>
                    <Radio className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="text-lg font-extrabold text-cyan-300 font-mono">{scenario}</div>
                  <div className="text-[11px] text-slate-400">{stations.length} IoT nodes streaming</div>
                </div>
              </div>

              {/* Live API Integrations + Connected Panel Shortcuts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h2 className="font-bold text-sm text-white flex items-center space-x-2">
                      <Cpu className="w-4 h-4 text-violet-400" />
                      <span>External API Integrations (.env Live Status)</span>
                    </h2>
                    <span className="text-[10px] font-mono text-slate-400">/api/health</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {[
                      { label: 'Google Gemini AI', active: health?.integrations?.gemini },
                      { label: 'OpenWeatherMap', active: health?.integrations?.openWeather },
                      { label: 'Telegram Alerts', active: health?.integrations?.telegram },
                      { label: 'Twilio SMS', active: health?.integrations?.twilio }
                    ].map((api) => (
                      <div key={api.label} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                        <span className="text-slate-300 font-medium">{api.label}</span>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${
                          api.active
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          {api.active ? 'LIVE' : 'OFF'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Contact Us Preview */}
                <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h2 className="font-bold text-sm text-white flex items-center space-x-2">
                      <MessageSquare className="w-4 h-4 text-cyan-400" />
                      <span>Latest User Panel Inquiries</span>
                    </h2>
                    <button
                      onClick={() => setAdminTab('inbox')}
                      className="text-xs text-violet-400 hover:text-violet-300 font-semibold"
                    >
                      Open Full Inbox →
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {contacts.slice(0, 3).map((c) => (
                      <div key={c.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-100 truncate">{c.subject}</div>
                          <div className="text-[11px] text-slate-400 truncate">{c.name} • {c.stationName}</div>
                        </div>
                        <span className={`shrink-0 text-[10px] font-mono px-2 py-0.5 rounded-full border ${statusPill(c.status)}`}>
                          {c.status}
                        </span>
                      </div>
                    ))}
                    {contacts.length === 0 && (
                      <p className="text-xs text-slate-500 text-center py-4">No Contact Us messages yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CONTACT US INBOX */}
          {adminTab === 'inbox' && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-white">User Panel Contact Us Inbox</h2>
                  <p className="text-xs text-slate-400">
                    Messages submitted via User Panel → Contact Us (`/contact`) arrive here in real time. Replies sync back to users immediately.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search tickets..."
                      className="bg-slate-900 border border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold border transition ${
                        statusFilter === st
                          ? 'bg-violet-950 text-violet-200 border-violet-500/60'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {filteredContacts.length === 0 ? (
                  <div className="p-10 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-400">
                    No matching Contact Us messages. Submit one from the User Panel (`/contact`) to test live sync!
                  </div>
                ) : (
                  filteredContacts.map((ticket) => (
                    <div key={ticket.id} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-lg">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-violet-300">{ticket.id}</span>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${priorityPill(ticket.priority)}`}>
                            {ticket.priority}
                          </span>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${statusPill(ticket.status)}`}>
                            {ticket.status}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                            {ticket.category}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteTicket(ticket.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition"
                          title="Delete ticket"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-bold text-sm text-white">{ticket.subject}</h3>
                        <p className="text-xs text-slate-300 leading-relaxed">{ticket.message}</p>
                        <div className="text-[11px] font-mono text-slate-400 pt-1">
                          From: <span className="text-slate-200">{ticket.name}</span> ({ticket.email}
                          {ticket.phone ? ` • ${ticket.phone}` : ''}) • Area: <span className="text-cyan-400">{ticket.stationName}</span>
                        </div>
                      </div>

                      {ticket.adminReply && (
                        <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs">
                          <div className="text-[10px] font-mono text-emerald-400 font-bold mb-1">
                            SENT REPLY ({ticket.repliedBy || 'Admin'}):
                          </div>
                          <div className="text-emerald-100">{ticket.adminReply}</div>
                        </div>
                      )}

                      {/* Admin Reply Box & Status Actions */}
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <input
                          type="text"
                          value={replyDrafts[ticket.id] ?? ticket.adminReply ?? ''}
                          onChange={(e) => setReplyDrafts({ ...replyDrafts, [ticket.id]: e.target.value })}
                          placeholder="Write an official Admin reply (visible live to the user)..."
                          className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500"
                        />
                        <div className="flex items-center space-x-2">
                          <button
                            disabled={savingId === ticket.id}
                            onClick={() => handleUpdateTicket(ticket.id, 'IN_PROGRESS')}
                            className="px-3 py-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-xs font-bold flex items-center space-x-1 transition"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Reply</span>
                          </button>
                          <button
                            disabled={savingId === ticket.id}
                            onClick={() => handleUpdateTicket(ticket.id, 'RESOLVED')}
                            className="px-3 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-200 text-xs font-bold flex items-center space-x-1 transition"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Resolve</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: BASIN & SCENARIO CONTROLS */}
          {adminTab === 'controls' && (
            <div className="space-y-6 animate-fade-in">
              <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div>
                  <h2 className="text-base font-extrabold text-white">Global Hydrological Simulation Control</h2>
                  <p className="text-xs text-slate-400">
                    Switch basin weather scenarios live — updates propagate immediately to every connected User Panel over Socket.IO.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {SCENARIOS.map((sc) => (
                    <button
                      key={sc.id}
                      onClick={() => {
                        changeScenario(sc.id);
                        showToast(`Basin scenario switched to ${sc.id}`);
                      }}
                      className={`p-4 rounded-xl border text-left transition ${
                        scenario === sc.id
                          ? 'bg-violet-950/70 border-violet-500 text-white shadow-lg'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="font-bold text-xs">{sc.label}</div>
                      <div className="text-[11px] text-slate-400 mt-1">{sc.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-white">Live Station Matrix</h3>
                  <button
                    onClick={() => onNavigateToUserPanel('telemetry')}
                    className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
                  >
                    Inspect in User Panel →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="text-[10px] font-mono uppercase text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-2 pr-3">ID</th>
                        <th className="py-2 pr-3">Station Name</th>
                        <th className="py-2 pr-3">Water Level</th>
                        <th className="py-2 pr-3">Risk Level</th>
                        <th className="py-2">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {stations.map((s) => (
                        <tr key={s.id} className="hover:bg-slate-800/40">
                          <td className="py-2.5 pr-3 font-mono text-cyan-400 font-bold">{s.id}</td>
                          <td className="py-2.5 pr-3 text-slate-200 font-medium">{s.name}</td>
                          <td className="py-2.5 pr-3 font-mono text-slate-200">{s.currentTelemetry?.waterLevel?.toFixed(2)} m</td>
                          <td className="py-2.5 pr-3 font-mono font-bold text-slate-200">{s.riskAnalysis?.riskLevel}</td>
                          <td className="py-2.5 font-mono text-slate-300">{s.riskAnalysis?.riskScore}/100</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: USERS & PANEL ACCESS */}
          {adminTab === 'users' && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h2 className="text-lg font-extrabold text-white">Registered Roles & Panel Access Matrix</h2>
                <p className="text-xs text-slate-400">
                  Admins have full access to both the Admin Panel (`/admin`) and the User Panel (`/user`). Standard officers access the User Panel & Contact Us portal.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {usersList.map((u) => {
                  const isSuper = u.badge === 'ROOT-ADMIN' || u.role === 'Super Admin';
                  return (
                    <div key={u.id} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-sm text-white">{u.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            {u.badge}
                          </span>
                        </div>
                        <div className="text-xs text-cyan-400">{u.role}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{u.email}</div>
                        <div className="text-[11px] text-slate-500">{u.agency}</div>
                      </div>
                      <span className={`shrink-0 text-[10px] font-mono px-2.5 py-1 rounded-full border font-bold ${
                        isSuper
                          ? 'bg-violet-950 text-violet-300 border-violet-500/40'
                          : 'bg-cyan-950 text-cyan-300 border-cyan-500/40'
                      }`}>
                        {isSuper ? 'ADMIN + USER PANEL' : 'USER PANEL ONLY'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          </div>
        </main>
      </div>
    </div>
  );
};
