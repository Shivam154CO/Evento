'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Event,
  getCurrentClubId,
  listEventsForClub,
  closeEvent,
  cancelEvent,
  duplicateEvent,
  ensureDemoData
} from '../../../../lib/api';
import {
  PlusCircle,
  Download,
  Eye,
  Edit2,
  Lock,
  XCircle,
  Copy,
  Calendar,
  Users,
  CheckCircle,
  Trophy,
  Bell,
  Sparkles,
  Zap,
  Clock,
  MapPin,
  BookOpen,
  Star,
  TrendingUp,
  Activity,
  Heart,
  Award,
  Target,
  Rocket,
  Shield
} from 'lucide-react';

type StatusFilter = 'ALL' | 'ACTIVE' | 'CLOSED' | 'CANCELLED';
type TimeFilter = 'ALL' | 'UPCOMING' | 'PAST';

export default function EventsListPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<StatusFilter>('ALL');
  const [time, setTime] = useState<TimeFilter>('UPCOMING');
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [clubId, setClubId] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const id = await getCurrentClubId();
        if (id && id !== '{}' && id !== '') {
          setClubId(id);
          const ev = await listEventsForClub(id);
          setEvents(ev);
        } else {
          // Don't auto-create demo data, just show empty state
          setEvents([]);
        }
      } catch (error) {
        console.error('Error loading events:', error);
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const filtered = useMemo(() => {
    const now = new Date();
    return events.filter((e) => {
      if (status !== 'ALL' && e.status !== status) return false;
      const date = new Date(e.date_time);
      if (time === 'UPCOMING' && date < now) return false;
      if (time === 'PAST' && date >= now) return false;
      return true;
    });
  }, [events, status, time]);

  const stats = useMemo(() => {
    const now = new Date();
    return {
      total: events.length,
      active: events.filter((e) => e.status === 'ACTIVE').length,
      upcoming: events.filter((e) => new Date(e.date_time) >= now).length,
      closed: events.filter((e) => e.status === 'CLOSED').length,
      pendingAttendance: events.filter((e) => new Date(e.date_time) < new Date() && !e.attendance_locked).length,
      certificatesIssued: events.filter((e) => e.certificate_enabled && e.status === 'COMPLETED').length,
    };
  }, [events]);

  const handleClose = async (id: string) => {
    setActioningId(id);
    try {
      const updated = await closeEvent(id);
      setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
    } catch (error) {
      console.error('Error closing event:', error);
    } finally {
      setActioningId(null);
    }
  };

  const handleCancel = async (id: string) => {
    setActioningId(id);
    try {
      const updated = await cancelEvent(id);
      setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
    } catch (error) {
      console.error('Error cancelling event:', error);
    } finally {
      setActioningId(null);
    }
  };

  const handleDuplicate = async (id: string) => {
    if (!clubId) return;
    setActioningId(id);
    try {
      const copy = await duplicateEvent(id);
      setEvents((prev) => [...prev, copy]);
    } catch (error) {
      console.error('Error duplicating event:', error);
    } finally {
      setActioningId(null);
    }
  };

  const handleExportCSV = () => {
    if (!filtered.length) return;
    const header = ['Title', 'Date', 'Time', 'Mode', 'Venue', 'Status', 'Registration Limit'];
    const rows = filtered.map((e) => [
      e.title,
      new Date(e.date_time).toLocaleDateString(),
      new Date(e.date_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      e.mode,
      e.venue,
      e.status,
      e.limit || '',
    ]);
    const csv = [header, ...rows].map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'events.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const goCreate = () => router.push('/club/events/new');

  if (!clubId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4">
        <div className="max-w-7xl mx-auto py-16 text-center">
          <div className="bg-white rounded-3xl p-12 shadow-xl border border-slate-200">
            <Calendar className="h-16 w-16 text-slate-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-slate-900 mb-3">No Club Selected</h2>
            <p className="text-slate-600 mb-8 max-w-md mx-auto">
              Please select or create a club to start managing events.
            </p>
            <button
              onClick={() => router.push('/club/dashboard')}
              className="inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 px-8 py-4 text-sm font-semibold text-white hover:from-sky-600 hover:to-sky-700 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Rocket className="h-5 w-5" />
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Hero Section - Fixed Positioning Removed */}
        <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8 text-white shadow-2xl relative">
          <div className="absolute inset-0 bg-black/10"></div>
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full animate-pulse"></div>
            <div className="absolute top-1/2 -left-8 w-24 h-24 bg-white/5 rounded-full animate-bounce"></div>
            <div className="absolute -bottom-4 right-1/4 w-20 h-20 bg-white/10 rounded-full animate-pulse delay-1000"></div>
            <Sparkles className="absolute top-4 right-4 w-6 h-6 text-yellow-300 animate-spin" />
            <Star className="absolute bottom-4 left-4 w-5 h-5 text-yellow-200 animate-ping" />
          </div>
          <div className="relative flex items-center justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Rocket className="w-6 h-6 animate-bounce" />
                <p className="text-lg opacity-90 font-medium">Event Management Hub</p>
              </div>
              <h1 className="text-5xl font-bold tracking-tight mt-1 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
                Club Events
              </h1>
              <p className="mt-4 max-w-2xl text-base opacity-90 leading-relaxed">
                Create, manage, and track all club events with our powerful dashboard. From workshops to seminars, bring your ideas to life with seamless event management.
              </p>
              <div className="mt-8 flex gap-4">
                <button
                  onClick={goCreate}
                  className="group inline-flex items-center gap-3 rounded-xl bg-white/20 backdrop-blur-sm px-8 py-4 text-sm font-semibold hover:bg-white/30 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <Zap className="h-5 w-5 group-hover:animate-pulse" />
                  Create Event
                  <Sparkles className="h-4 w-4 group-hover:animate-spin" />
                </button>
                <button
                  onClick={() => router.push('/club/notifications')}
                  className="inline-flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur-sm px-6 py-4 text-sm font-medium hover:bg-white/20 transition-all duration-300"
                >
                  <Bell className="h-5 w-5" />
                  Notifications
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Cards with Animations */}
        {!loading && events.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-6 mb-8">
            {[
              { icon: Calendar, label: 'Total Events', value: stats.total, color: 'from-sky-500 to-sky-600', bg: 'from-sky-50 to-sky-100', text: 'text-sky-700' },
              { icon: CheckCircle, label: 'Active', value: stats.active, color: 'from-emerald-500 to-emerald-600', bg: 'from-emerald-50 to-emerald-100', text: 'text-emerald-700' },
              { icon: Users, label: 'Upcoming', value: stats.upcoming, color: 'from-blue-500 to-blue-600', bg: 'from-blue-50 to-blue-100', text: 'text-blue-700' },
              { icon: Lock, label: 'Closed', value: stats.closed, color: 'from-amber-500 to-amber-600', bg: 'from-amber-50 to-amber-100', text: 'text-amber-700' },
              { icon: Activity, label: 'Pending Attendance', value: stats.pendingAttendance, color: 'from-orange-500 to-orange-600', bg: 'from-orange-50 to-orange-100', text: 'text-orange-700' },
              { icon: Trophy, label: 'Certificates Issued', value: stats.certificatesIssued, color: 'from-purple-500 to-purple-600', bg: 'from-purple-50 to-purple-100', text: 'text-purple-700' },
            ].map((stat, index) => (
              <div
                key={stat.label}
                className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${stat.bg} p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className={`relative flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:rotate-12`}>
                  <stat.icon className="h-7 w-7 group-hover:scale-110 transition-transform duration-300" />
                </div>
                <div className="relative mt-4">
                  <p className="text-3xl font-bold text-slate-900 group-hover:text-slate-800 transition-colors duration-300">{stat.value}</p>
                  <p className={`text-sm font-medium mt-1 ${stat.text} group-hover:font-semibold transition-all duration-300`}>{stat.label}</p>
                </div>
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <TrendingUp className="h-4 w-4 text-slate-500" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Filters and Export with Enhanced Styling */}
        {events.length > 0 && (
          <div className="flex flex-wrap gap-4 text-sm bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="inline-flex items-center gap-3 rounded-full bg-slate-50 px-4 py-2 shadow-sm border border-slate-200">
              <span className="text-slate-600 font-medium flex items-center gap-2">
                <Target className="h-4 w-4" />
                Status:
              </span>
              {(['ALL', 'ACTIVE', 'CLOSED', 'CANCELLED'] as StatusFilter[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all duration-300 transform hover:scale-105 ${status === s
                    ? 'bg-gradient-to-r from-sky-500 to-sky-600 text-white shadow-lg hover:shadow-xl'
                    : 'text-slate-600 hover:bg-slate-200 hover:text-slate-800'
                    }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="inline-flex items-center gap-3 rounded-full bg-slate-50 px-4 py-2 shadow-sm border border-slate-200">
              <span className="text-slate-600 font-medium flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Time:
              </span>
              {(['ALL', 'UPCOMING', 'PAST'] as TimeFilter[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTime(t)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all duration-300 transform hover:scale-105 ${time === t
                    ? 'bg-gradient-to-r from-slate-800 to-slate-900 text-white shadow-lg hover:shadow-xl'
                    : 'text-slate-600 hover:bg-slate-200 hover:text-slate-800'
                    }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <button
              onClick={handleExportCSV}
              className="ml-auto inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-3 text-sm font-medium text-white hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <Download className="h-4 w-4" />
              Export CSV
              <Sparkles className="h-4 w-4 animate-pulse" />
            </button>
          </div>
        )}

        {/* Events Grid with Enhanced Cards */}
        <div className="rounded-3xl bg-white p-8 shadow-xl border border-slate-200">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">
                {events.length > 0 ? `Events (${filtered.length})` : 'Events'}
              </h2>
              <p className="text-slate-600">
                {events.length > 0
                  ? 'Manage and track all your club events'
                  : 'Create your first event to get started'}
              </p>
            </div>
            <button
              className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 px-6 py-3 text-sm font-semibold text-white hover:from-sky-600 hover:to-sky-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              onClick={goCreate}
            >
              <PlusCircle className="h-5 w-5 group-hover:animate-pulse" />
              New Event
              <Zap className="h-4 w-4 group-hover:animate-bounce" />
            </button>
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-sky-200 border-t-sky-600 mx-auto mb-4"></div>
              <p className="text-slate-500 text-lg">Loading events...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center">
              <div className="relative">
                <Calendar className="h-16 w-16 text-slate-300 mx-auto mb-6" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                {events.length === 0 ? 'No events found' : 'No events match your filters'}
              </h3>
              <p className="text-slate-500 mb-6 max-w-md mx-auto">
                {events.length === 0
                  ? 'Start your event journey by creating your first event!'
                  : 'Try adjusting your filters to see more events.'}
              </p>
              {events.length === 0 && (
                <button
                  onClick={goCreate}
                  className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 px-8 py-4 text-sm font-semibold text-white hover:from-sky-600 hover:to-sky-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  <Rocket className="h-5 w-5 group-hover:animate-bounce" />
                  Create your first event
                  <Sparkles className="h-4 w-4 group-hover:animate-spin" />
                </button>
              )}
              {events.length > 0 && (
                <button
                  onClick={() => {
                    setStatus('ALL');
                    setTime('ALL');
                  }}
                  className="text-sky-600 hover:text-sky-700 font-medium"
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((e, index) => (
                <div
                  key={e.id}
                  className={`group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 ${hoveredCard === e.id ? 'ring-2 ring-sky-400 ring-opacity-50' : ''
                    }`}
                  style={{ animationDelay: `${index * 150}ms` }}
                  onMouseEnter={() => setHoveredCard(e.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  {/* Animated Background Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                  {/* Event Poster with Enhanced Styling */}
                  {e.poster_url && (
                    <div className="mb-6 rounded-2xl overflow-hidden shadow-lg group-hover:shadow-xl transition-shadow duration-300 relative">
                      <img
                        src={e.poster_url}
                        alt={e.title}
                        className="w-full h-40 object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                  )}

                  {/* Event Type and Status Badges */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${e.event_type === 'CLUB' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                      e.event_type === 'SEMINAR' ? 'bg-green-100 text-green-700 border border-green-200' :
                        e.event_type === 'WORKSHOP' ? 'bg-purple-100 text-purple-700 border border-purple-200' :
                          'bg-orange-100 text-orange-700 border border-orange-200'
                      }`}>
                      <Award className="h-3 w-3" />
                      {e.event_type}
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${e.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                      e.status === 'CLOSED' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                        'bg-red-100 text-red-700 border border-red-200'
                      }`}>
                      <Activity className="h-3 w-3" />
                      {e.status}
                    </span>
                  </div>

                  {/* Event Title and Description */}
                  <h3 className="font-bold text-slate-900 text-xl mb-3 line-clamp-2 group-hover:text-sky-700 transition-colors duration-300">
                    {e.title}
                  </h3>
                  <p className="text-sm text-slate-600 mb-4 line-clamp-2 leading-relaxed">
                    {e.description}
                  </p>

                  {/* Event Details with Icons */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-slate-200 transition-colors duration-300">
                        <Calendar className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">
                          {new Date(e.date_time).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(e.date_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-slate-200 transition-colors duration-300">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{e.mode}</p>
                        <p className="text-xs text-slate-500">{e.venue}</p>
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Action Buttons */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <button
                        className="group/btn inline-flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 transition-all duration-300 transform hover:scale-105"
                        onClick={() => router.push(`/club/events/${e.id}/registrations`)}
                        disabled={actioningId === e.id}
                      >
                        <Eye className="h-3.5 w-3.5 group-hover/btn:scale-110 transition-transform duration-300" />
                        View
                      </button>
                      <button
                        className="group/btn inline-flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all duration-300 transform hover:scale-105"
                        onClick={() => router.push(`/club/events/edit/${e.id}`)}
                        disabled={actioningId === e.id}
                      >
                        <Edit2 className="h-3.5 w-3.5 group-hover/btn:rotate-12 transition-transform duration-300" />
                        Edit
                      </button>
                      {e.attendance_requirement === 'OFFICIAL' && (
                        <button
                          className="group/btn inline-flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-xl bg-green-50 text-green-700 hover:bg-green-100 transition-all duration-300 transform hover:scale-105"
                          onClick={() => router.push(`/club/official-attendance?event=${e.id}`)}
                          disabled={actioningId === e.id}
                        >
                          <CheckCircle className="h-3.5 w-3.5 group-hover/btn:scale-110 transition-transform duration-300" />
                          Attendance
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {e.attendance_requirement === 'OFFICIAL' && (
                        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          <Shield className="h-3 w-3" />
                          Official
                        </div>
                      )}
                      {e.attendance_locked && (
                        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                          <Lock className="h-3 w-3" />
                          Locked
                        </div>
                      )}
                      {e.status === 'ACTIVE' && (
                        <button
                          className="group/btn inline-flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 transition-all duration-300 transform hover:scale-105 disabled:opacity-50"
                          onClick={() => handleClose(e.id)}
                          disabled={actioningId === e.id}
                          title="Close Event"
                        >
                          <Lock className="h-3.5 w-3.5 group-hover/btn:scale-110 transition-transform duration-300" />
                        </button>
                      )}
                      {e.status !== 'CANCELLED' && (
                        <button
                          className="group/btn inline-flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 transition-all duration-300 transform hover:scale-105 disabled:opacity-50"
                          onClick={() => handleCancel(e.id)}
                          disabled={actioningId === e.id}
                          title="Cancel Event"
                        >
                          <XCircle className="h-3.5 w-3.5 group-hover/btn:rotate-180 transition-transform duration-300" />
                        </button>
                      )}
                      <button
                        className="group/btn inline-flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 transition-all duration-300 transform hover:scale-105 disabled:opacity-50"
                        onClick={() => handleDuplicate(e.id)}
                        disabled={actioningId === e.id}
                        title="Duplicate Event"
                      >
                        <Copy className="h-3.5 w-3.5 group-hover/btn:animate-pulse" />
                      </button>
                    </div>
                  </div>

                  {/* Hover Effect Sparkles */}
                  {hoveredCard === e.id && (
                    <div className="absolute top-4 right-4">
                      <Sparkles className="h-5 w-5 text-yellow-400 animate-spin" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}