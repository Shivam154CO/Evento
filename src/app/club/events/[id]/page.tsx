'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Event,
  getEventById,
  listRegistrations,
  Registration,
  listAttendance,
  Attendance,
  closeEvent,
  cancelEvent,
} from '../../../../../lib/api';
import { Calendar, MapPin, Users, Globe, Building, Lock, X, ClipboardList, FileText, Check } from 'lucide-react';

type Tab = 'OVERVIEW' | 'REGISTRATIONS' | 'ATTENDANCE';

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const eventId = params?.id;

  const [tab, setTab] = useState<Tab>('OVERVIEW');
  const [event, setEvent] = useState<Event | null>(null);
  const [regs, setRegs] = useState<Registration[]>([]);
  const [atts, setAtts] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [actioningId, setActioningId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!eventId) return;
      const ev = await getEventById(eventId);
      setEvent(ev);
      if (ev) {
        const [r, a] = await Promise.all([listRegistrations(ev.id), listAttendance(ev.id)]);
        setRegs(r);
        setAtts(a);
      }
      setLoading(false);
    };
    load();
  }, [eventId]);

  const totalRegistrations = regs.length;
  const totalPresent = atts.filter((a) => a.status === 'PRESENT').length;
  const attendanceRate = totalRegistrations ? Math.round((totalPresent / totalRegistrations) * 100) : 0;

  const handleClose = async () => {
    if (!event || actioningId) return;
    setActioningId(event.id);
    try {
      const updated = await closeEvent(event.id);
      setEvent(updated);
    } finally {
      setActioningId(null);
    }
  };

  const handleCancel = async () => {
    if (!event || actioningId) return;
    setActioningId(event.id);
    try {
      const updated = await cancelEvent(event.id);
      setEvent(updated);
    } finally {
      setActioningId(null);
    }
  };

  if (!eventId || loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-sm text-slate-500">Loading event details...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-6">
        <div className="mx-auto max-w-6xl">
          <button
            onClick={() => router.push('/club/events')}
            className="text-sm text-sky-600 hover:text-sky-700 mb-6"
          >
            ← Back to events
          </button>
          <p className="text-sm text-slate-500">Event not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <button
            onClick={() => router.push('/club/events')}
            className="text-sm text-sky-600 hover:text-sky-700 mb-4"
          >
            ← Back to events
          </button>

          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-slate-900 mb-2">{event.title}</h1>
                <p className="text-slate-600 mb-4">{event.description}</p>
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-slate-500" />
                    <span className="text-slate-700">{new Date(event.date_time).toLocaleDateString()} • {new Date(event.date_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-500" />
                    <span className="text-slate-700">{event.mode === 'ONLINE' ? <Globe className="inline h-4 w-4 mr-1" /> : <Building className="inline h-4 w-4 mr-1" />} {event.mode === 'ONLINE' ? 'Online' : 'Offline'} • {event.venue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-slate-500" />
                    <span className="text-slate-700">{event.limit} seats</span>
                  </div>
                </div>
              </div>
              <span className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold ${event.status === 'ACTIVE'
                ? 'bg-emerald-100 text-emerald-700'
                : event.status === 'CLOSED'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-red-100 text-red-700'
                }`}>
                {event.status}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 shadow-sm">
            <p className="text-2xl font-bold text-sky-700">{totalRegistrations}</p>
            <p className="text-xs text-sky-600 mt-1">Total Registrations</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
            <p className="text-2xl font-bold text-emerald-700">{totalPresent}</p>
            <p className="text-xs text-emerald-600 mt-1">Present</p>
          </div>
          <div className="rounded-xl border border-purple-200 bg-purple-50 p-4 shadow-sm">
            <p className="text-2xl font-bold text-purple-700">{totalRegistrations - totalPresent}</p>
            <p className="text-xs text-purple-600 mt-1">Absent</p>
          </div>
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 shadow-sm">
            <p className="text-2xl font-bold text-blue-700">{attendanceRate}%</p>
            <p className="text-xs text-blue-600 mt-1">Attendance Rate</p>
          </div>
        </div>

        {event.status === 'ACTIVE' && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleClose}
              disabled={actioningId === event.id}
              className="px-4 py-2 bg-amber-50 border border-amber-200 text-amber-700 text-sm font-medium rounded-lg hover:bg-amber-100 disabled:opacity-50 transition-all"
            >
              🔒 Close Registration
            </button>
            <button
              onClick={handleCancel}
              disabled={actioningId === event.id}
              className="px-4 py-2 bg-red-50 border border-red-200 text-red-700 text-sm font-medium rounded-lg hover:bg-red-100 disabled:opacity-50 transition-all"
            >
              ✕ Cancel Event
            </button>
          </div>
        )}

        <div className="flex gap-1 border-b border-slate-200 bg-white rounded-t-2xl">
          {(['OVERVIEW', 'REGISTRATIONS', 'ATTENDANCE'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab === t
                ? 'border-sky-600 text-sky-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
            >
              {t === 'OVERVIEW' && '📋 Overview'}
              {t === 'REGISTRATIONS' && '📝 Registrations'}
              {t === 'ATTENDANCE' && '✓ Attendance'}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-b-2xl border border-slate-200 border-t-0 p-6 shadow-sm">
          {tab === 'OVERVIEW' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">Category</h3>
                <p className="text-slate-600">{event.category}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">Registration Deadline</h3>
                <p className="text-slate-600">{new Date(event.registration_deadline).toLocaleString()}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">Quick Links</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setTab('REGISTRATIONS')}
                    className="px-4 py-2 bg-sky-50 border border-sky-200 text-sky-700 text-sm font-medium rounded-lg hover:bg-sky-100"
                  >
                    View Registrations
                  </button>
                  <button
                    onClick={() => setTab('ATTENDANCE')}
                    className="px-4 py-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium rounded-lg hover:bg-emerald-100"
                  >
                    View Attendance
                  </button>
                  <button
                    onClick={() => router.push(`/club/events/${event.id}/registrations`)}
                    className="px-4 py-2 bg-purple-50 border border-purple-200 text-purple-700 text-sm font-medium rounded-lg hover:bg-purple-100"
                  >
                    Manage Registrations
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'REGISTRATIONS' && (
            <div>
              <p className="text-sm text-slate-600 mb-4">Showing {regs.length} registrations</p>
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">PRN</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">Name</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">Email</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">Registered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {regs.map((r) => (
                      <tr key={r.id} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="px-4 py-3 text-slate-900">{r.prn}</td>
                        <td className="px-4 py-3 text-slate-900">{r.name}</td>
                        <td className="px-4 py-3 text-slate-600">{r.email}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${r.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' :
                            r.status === 'REGISTERED' ? 'bg-blue-100 text-blue-700' :
                              r.status === 'WAITLISTED' ? 'bg-amber-100 text-amber-700' :
                                'bg-red-100 text-red-700'
                            }`}>
                            {r.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs">{new Date(r.registered_at || Date.now()).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'ATTENDANCE' && (
            <div>
              <p className="text-sm text-slate-600 mb-4">Showing {atts.length} attendance records</p>
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">PRN</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">Marked At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {atts.map((a) => (
                      <tr key={a.id} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="px-4 py-3 text-slate-900">{a.prn}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${a.status === 'PRESENT' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                            }`}>
                            {a.status === 'PRESENT' ? 'Present' : a.status || 'Absent'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs">{new Date(a.timestamp || Date.now()).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
