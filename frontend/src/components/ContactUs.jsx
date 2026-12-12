import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MessageSquare,
  ShieldCheck,
  Radio,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFloodData } from '../context/FloodDataContext';
import { useLanguage } from '../context/LanguageContext';

const CATEGORIES = [
  { value: 'EMERGENCY_HELP', label: '🚨 Emergency Flood Help' },
  { value: 'FLOOD_REPORT', label: '🌊 Local Flood Sighting / Waterlogging' },
  { value: 'EVACUATION_QUERY', label: '🏛️ Relief Shelter & Evacuation Query' },
  { value: 'SENSOR_ISSUE', label: '📡 IoT Sensor / Hardware Fault' },
  { value: 'GENERAL', label: '💬 General Support / Feedback' }
];

const PRIORITIES = [
  { value: 'NORMAL', label: 'Normal', badge: 'bg-slate-800 text-slate-300 border-slate-700' },
  { value: 'HIGH', label: 'High', badge: 'bg-amber-950 text-amber-300 border-amber-500/40' },
  { value: 'URGENT', label: 'Urgent', badge: 'bg-rose-950 text-rose-300 border-rose-500/40' }
];

export const ContactUs = () => {
  const { user } = useAuth();
  const { stations } = useFloodData();
  const { t } = useLanguage();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    stationId: stations[0]?.id || '',
    category: 'FLOOD_REPORT',
    priority: 'NORMAL',
    subject: '',
    message: ''
  });

  const [tickets, setTickets] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitNotice, setSubmitNotice] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchTickets = async () => {
    try {
      const res = await axios.get('/api/contact');
      if (res.data?.success) {
        setTickets(res.data.data || []);
      }
    } catch {
      // Keep current list on transient error
    }
  };

  useEffect(() => {
    fetchTickets();

    const apiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '') || undefined;
    const socket = io(apiUrl, { transports: ['websocket', 'polling'], reconnectionAttempts: 2 });

    socket.on('contact:new', (ticket) => {
      setTickets((prev) => (prev.some((t) => t.id === ticket.id) ? prev : [ticket, ...prev]));
    });
    socket.on('contact:updated', (updated) => {
      setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    });
    socket.on('contact:deleted', ({ id }) => {
      setTickets((prev) => prev.filter((t) => t.id !== id));
    });

    return () => socket.disconnect();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitNotice(null);

    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setErrorMsg('Please fill in your name, email, subject, and message.');
      return;
    }

    setSubmitting(true);
    try {
      const selectedStation = stations.find((s) => s.id === form.stationId);
      const res = await axios.post('/api/contact', {
        ...form,
        stationName: selectedStation ? selectedStation.name : 'General / Basin-Wide'
      });

      if (res.data?.success) {
        const created = res.data.data;
        setTickets((prev) => (prev.some((t) => t.id === created.id) ? prev : [created, ...prev]));
        setSubmitNotice({
          id: created.id,
          text: 'Your message was delivered directly to the FloodGuard AI Admin Panel & saved to MongoDB.'
        });
        setForm((prev) => ({ ...prev, subject: '', message: '' }));
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Could not submit inquiry. Please ensure backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  const statusBadge = (status) => {
    if (status === 'RESOLVED') return 'bg-emerald-950 text-emerald-300 border-emerald-500/40';
    if (status === 'IN_PROGRESS') return 'bg-cyan-950 text-cyan-300 border-cyan-500/40';
    return 'bg-amber-950 text-amber-300 border-amber-500/40';
  };

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      {/* Clean Modern Header */}
      <div className="app-card p-6 rounded-2xl bg-[#111114] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold text-white tracking-tight">
            {t('contact.title')}
          </h1>
          <p className="text-xs text-zinc-400 max-w-xl">
            {t('contact.subtitle')}
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <div className="px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-right">
            <div className="text-[11px] text-rose-400 font-medium">{t('contact.helplineLabel')}</div>
            <div className="text-base font-semibold font-mono text-white leading-tight">1077 / 112</div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Contact Us Form (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <Send className="w-4 h-4 text-cyan-400" />
              <h2 className="font-bold text-sm text-slate-100">{t('contact.formTitle')}</h2>
            </div>
            <span className="text-[11px] font-mono text-emerald-400 flex items-center space-x-1">
              <Radio className="w-3 h-3 animate-pulse" />
              <span>{t('contact.directInbox')}</span>
            </span>
          </div>

          {submitNotice && (
            <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs flex items-start space-x-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Ticket {submitNotice.id} Submitted!</div>
                <div className="text-emerald-300/90 mt-0.5">{submitNotice.text}</div>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Phone Number (Optional)</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98480 XXXXX"
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Related Station / Area</label>
                <select
                  value={form.stationId}
                  onChange={(e) => setForm({ ...form, stationId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  <option value="">General / Basin-Wide</option>
                  {stations.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} — {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Inquiry Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Priority Level</label>
                <div className="grid grid-cols-3 gap-2">
                  {PRIORITIES.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => setForm({ ...form, priority: p.value })}
                      className={`py-2 rounded-xl border font-mono text-xs font-bold transition ${
                        form.priority === p.value
                          ? `${p.badge} ring-2 ring-cyan-500/40`
                          : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Subject *</label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Brief summary of your report or request"
                className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Detailed Message *</label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Describe water level conditions, landmark location, sensor observations, or assistance needed..."
                className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-medium text-xs flex items-center justify-center space-x-2 transition"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? t('contact.submitting') : t('contact.submitBtn')}</span>
            </button>
          </form>
        </div>

        {/* Right: Contact Info + Live Ticket History (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* EOC Contact Details Card */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3.5">
            <h3 className="font-bold text-sm text-slate-100 flex items-center space-x-2 border-b border-slate-800 pb-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{t('contact.directoryTitle')}</span>
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-start space-x-3 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                <Phone className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-200">Control Room & Rescue Dispatch</div>
                  <div className="text-slate-400 font-mono mt-0.5">Toll-Free: 1077 / 112 • VMC EOC: 0866-2424172</div>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-200">Municipal Support Email</div>
                  <div className="text-slate-400 font-mono mt-0.5">eoc-support@floodguard.gov</div>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-200">Command Center Headquarters</div>
                  <div className="text-slate-400 mt-0.5">VMC Emergency Operations Center, Canal Road, Vijayawada, AP 520001</div>
                </div>
              </div>
            </div>
          </div>

          {/* Live Submitted Tickets & Admin Replies */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="font-bold text-sm text-slate-100 flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>{t('contact.recentTitle')}</span>
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {tickets.length} Total
              </span>
            </div>

            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {tickets.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">No inquiries submitted yet.</p>
              ) : (
                tickets.slice(0, 8).map((t) => (
                  <div key={t.id} className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-cyan-400 font-bold">{t.id}</span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-semibold ${statusBadge(t.status)}`}>
                        {t.status}
                      </span>
                    </div>
                    <div className="font-semibold text-xs text-slate-100">{t.subject}</div>
                    <p className="text-[11px] text-slate-400 line-clamp-2">{t.message}</p>

                    {t.adminReply && (
                      <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-[11px] space-y-1">
                        <div className="text-emerald-400 font-bold font-mono text-[10px]">
                          ⚡ ADMIN REPLY ({t.repliedBy || 'Administrator'}):
                        </div>
                        <div className="text-emerald-100">{t.adminReply}</div>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>{t.name} • {t.stationName}</span>
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
