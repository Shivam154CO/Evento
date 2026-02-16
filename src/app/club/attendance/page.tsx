'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Event,
  Attendance,
  getCurrentClubId,
  listEventsForClub,
  listAllAttendanceForClub
} from '../../../../lib/api';
import {
  Calendar,
  Users,
  TrendingUp,
  CheckCircle,
  Sparkles,
  Star,
  Rocket,
  Target,
  Activity,
  Award,
  MapPin,
  Eye,
  BarChart3
} from 'lucide-react';

interface AttendanceSummary {
  event: Event;
  total: number;
  present: number;
}

export default function ClubAttendancePage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [atts, setAtts] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [clubId, setClubId] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const id = await getCurrentClubId();
        if (id && id !== '{}' && id !== '') {
          setClubId(id);
          const [ev, allAtts] = await Promise.all([
            listEventsForClub(id),
            listAllAttendanceForClub(id),
          ]);
          setEvents(ev);
          setAtts(allAtts);
        } else {
          setEvents([]);
          setAtts([]);
        }
      } catch (error) {
        console.error('Error loading attendance data:', error);
        setEvents([]);
        setAtts([]);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const summaries: AttendanceSummary[] = useMemo(() => {
    const byEvent: Record<string, { total: number; present: number }> = {};
    atts.forEach((a) => {
      if (!byEvent[a.event_id]) byEvent[a.event_id] = { total: 0, present: 0 };
      byEvent[a.event_id].total += 1;
      if (a.status === 'PRESENT') byEvent[a.event_id].present += 1;
    });
    return events
      .filter((e) => byEvent[e.id])
      .map((e) => ({
        event: e,
        total: byEvent[e.id].total,
        present: byEvent[e.id].present,
      }));
  }, [atts, events]);

  const stats = useMemo(() => {
    const totalEvents = summaries.length;
    const totalAttendees = summaries.reduce((sum, s) => sum + s.total, 0);
    const totalPresent = summaries.reduce((sum, s) => sum + s.present, 0);
    const averageAttendance = totalEvents > 0
      ? Math.round(summaries.reduce((sum, s) => sum + (s.total > 0 ? (s.present / s.total) * 100 : 0), 0) / totalEvents)
      : 0;
    const rates = summaries.map(s => s.total > 0 ? Math.round((s.present / s.total) * 100) : 0);
    const highestTurnout = rates.length > 0 ? Math.max(...rates) : 0;
    const lowestTurnout = rates.length > 0 ? Math.min(...rates) : 0;

    return {
      totalEvents,
      totalAttendees,
      totalPresent,
      averageAttendance,
      highestTurnout,
      lowestTurnout,
    };
  }, [summaries]);

  if (!clubId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4">
        <div className="max-w-7xl mx-auto py-16 text-center">
          <div className="bg-white rounded-3xl p-12 shadow-xl border border-slate-200">
            <BarChart3 className="h-16 w-16 text-slate-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-slate-900 mb-3">No Club Selected</h2>
            <p className="text-slate-600 mb-8 max-w-md mx-auto">
              Please select or create a club to view attendance analytics.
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
                <BarChart3 className="w-6 h-6 animate-bounce" />
                <p className="text-lg opacity-90 font-medium">Attendance Analytics</p>
              </div>
              <h1 className="text-5xl font-bold tracking-tight mt-1 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
                Club Attendance
              </h1>
              <p className="mt-4 max-w-2xl text-base opacity-90 leading-relaxed">
                Monitor attendance patterns across all your events. Track participation rates, identify trends, and optimize your event planning for better engagement.
              </p>
              <div className="mt-8 flex gap-4">
                <button
                  onClick={() => router.push('/club/events')}
                  className="group inline-flex items-center gap-3 rounded-xl bg-white/20 backdrop-blur-sm px-8 py-4 text-sm font-semibold hover:bg-white/30 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <Calendar className="h-5 w-5 group-hover:animate-pulse" />
                  View Events
                  <Sparkles className="h-4 w-4 group-hover:animate-spin" />
                </button>
                <button
                  onClick={() => router.push('/club/official-attendance')}
                  className="inline-flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur-sm px-6 py-4 text-sm font-medium hover:bg-white/20 transition-all duration-300"
                >
                  <CheckCircle className="h-5 w-5" />
                  Mark Attendance
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Cards - Only show if data exists */}
        {!loading && events.length > 0 && summaries.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-6 mb-8">
            {[
              { icon: Calendar, label: 'Events Tracked', value: stats.totalEvents, color: 'from-sky-500 to-sky-600', bg: 'from-sky-50 to-sky-100', text: 'text-sky-700' },
              { icon: Users, label: 'Total Attendees', value: stats.totalAttendees, color: 'from-emerald-500 to-emerald-600', bg: 'from-emerald-50 to-emerald-100', text: 'text-emerald-700' },
              { icon: CheckCircle, label: 'Total Present', value: stats.totalPresent, color: 'from-blue-500 to-blue-600', bg: 'from-blue-50 to-blue-100', text: 'text-blue-700' },
              { icon: TrendingUp, label: 'Avg Attendance', value: `${stats.averageAttendance}%`, color: 'from-amber-500 to-amber-600', bg: 'from-amber-50 to-amber-100', text: 'text-amber-700' },
              { icon: Award, label: 'Highest Turnout', value: `${stats.highestTurnout}%`, color: 'from-purple-500 to-purple-600', bg: 'from-purple-50 to-purple-100', text: 'text-purple-700' },
              { icon: Target, label: 'Lowest Turnout', value: `${stats.lowestTurnout}%`, color: 'from-orange-500 to-orange-600', bg: 'from-orange-50 to-orange-100', text: 'text-orange-700' },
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
                  <Activity className="h-4 w-4 text-slate-500" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Events Grid with Enhanced Cards */}
        <div className="rounded-3xl bg-white p-8 shadow-xl border border-slate-200">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">
                {summaries.length > 0 ? 'Event Attendance Details' : 'Attendance Overview'}
              </h2>
              <p className="text-slate-600">
                {summaries.length > 0
                  ? 'Detailed breakdown of attendance for each event'
                  : 'No attendance records available for your club yet'}
              </p>
            </div>
            {summaries.length > 0 && (
              <button
                onClick={() => router.push('/club/official-attendance')}
                className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <CheckCircle className="h-5 w-5 group-hover:animate-pulse" />
                Mark Attendance
              </button>
            )}
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-sky-200 border-t-sky-600 mx-auto mb-4"></div>
              <p className="text-slate-500 text-lg">Loading attendance data...</p>
              <div className="flex justify-center gap-2 mt-4">
                <div className="w-2 h-2 bg-sky-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-sky-500 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-sky-600 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          ) : events.length === 0 ? (
            <div className="py-16 text-center">
              <div className="relative">
                <Calendar className="h-16 w-16 text-slate-300 mx-auto mb-6" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">No events found</h3>
              <p className="text-slate-500 mb-6 max-w-md mx-auto">
                Create your first event to start tracking attendance!
              </p>
              <button
                onClick={() => router.push('/club/events/new')}
                className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 px-8 py-4 text-sm font-semibold text-white hover:from-sky-600 hover:to-sky-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <Rocket className="h-5 w-5 group-hover:animate-bounce" />
                Create Event
                <Sparkles className="h-4 w-4 group-hover:animate-spin" />
              </button>
            </div>
          ) : summaries.length === 0 ? (
            <div className="py-16 text-center">
              <div className="relative">
                <BarChart3 className="h-16 w-16 text-slate-300 mx-auto mb-6" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">No attendance records yet</h3>
              <p className="text-slate-500 mb-6 max-w-md mx-auto">
                Start tracking attendance by marking presence in your event attendance modules!
              </p>
              <button
                onClick={() => router.push('/club/official-attendance')}
                className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-8 py-4 text-sm font-semibold text-white hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <CheckCircle className="h-5 w-5 group-hover:animate-bounce" />
                Mark Attendance
                <Sparkles className="h-4 w-4 group-hover:animate-spin" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {summaries.map((s, index) => {
                const rate = s.total ? Math.round((s.present / s.total) * 100) : 0;
                const attendanceColor = rate >= 80 ? 'text-emerald-600' : rate >= 60 ? 'text-amber-600' : 'text-red-600';
                const progressColor = rate >= 80 ? 'bg-emerald-500' : rate >= 60 ? 'bg-amber-500' : 'bg-red-500';

                return (
                  <div
                    key={s.event.id}
                    className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 cursor-pointer"
                    style={{ animationDelay: `${index * 150}ms` }}
                    onClick={() => router.push(`/club/official-attendance?event=${s.event.id}`)}
                  >
                    {/* Animated Background Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                    {/* Event Poster or Icon */}
                    {s.event.poster_url ? (
                      <div className="mb-6 rounded-2xl overflow-hidden shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                        <img
                          src={s.event.poster_url}
                          alt={s.event.title}
                          className="w-full h-32 object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div className="mb-6 flex items-center justify-center w-full h-32 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 group-hover:from-slate-200 group-hover:to-slate-300 transition-all duration-300">
                        <Calendar className="h-12 w-12 text-slate-400 group-hover:scale-110 transition-transform duration-300" />
                      </div>
                    )}

                    {/* Event Title and Attendance Rate */}
                    <h3 className="font-bold text-slate-900 text-xl mb-2 line-clamp-2 group-hover:text-sky-700 transition-colors duration-300">
                      {s.event.title}
                    </h3>

                    {/* Attendance Progress Bar */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-600">Attendance Rate</span>
                        <span className={`text-lg font-bold ${attendanceColor}`}>{rate}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                        <div
                          className={`h-full ${progressColor} transition-all duration-1000 ease-out`}
                          style={{ width: `${rate}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Event Details */}
                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-3 text-sm text-slate-600">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-slate-200 transition-colors duration-300">
                          <Calendar className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">
                            {new Date(s.event.date_time).toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                          <p className="text-xs text-slate-500">
                            {new Date(s.event.date_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-slate-600">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-slate-200 transition-colors duration-300">
                          <MapPin className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{s.event.mode}</p>
                          <p className="text-xs text-slate-500">{s.event.venue}</p>
                        </div>
                      </div>
                    </div>

                    {/* Attendance Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="text-center p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                        <CheckCircle className="h-6 w-6 text-emerald-600 mx-auto mb-1" />
                        <p className="text-lg font-bold text-emerald-700">{s.present}</p>
                        <p className="text-xs text-emerald-600">Present</p>
                      </div>
                      <div className="text-center p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <Users className="h-6 w-6 text-slate-600 mx-auto mb-1" />
                        <p className="text-lg font-bold text-slate-700">{s.total}</p>
                        <p className="text-xs text-slate-600">Total</p>
                      </div>
                    </div>

                    {/* View Details Button */}
                    <div className="flex justify-center">
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-sky-600 group-hover:text-sky-700 transition-colors duration-300">
                        <Eye className="h-4 w-4" />
                        View Attendance Details
                      </span>
                    </div>

                    {/* Hover Effect Sparkles */}
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <Sparkles className="h-5 w-5 text-yellow-400 animate-spin" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}