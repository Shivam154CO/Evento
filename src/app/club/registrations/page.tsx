'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Event,
  getCurrentClubId,
  listEventsForClub,
  ensureDemoData,
  Registration,
  listRegistrations,
} from '../../../../lib/api';
import {
  Calendar,
  ChevronRight,
  Users,
  Sparkles,
  Zap,
  Rocket,
  Target,
  TrendingUp,
  Activity,
  Award,
  Star,
  Heart,
  ArrowRight,
  BarChart3,
  CheckCircle,
  Clock,
  MapPin,
  ExternalLink,
} from 'lucide-react';

export default function ClubRegistrationsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [eventRegistrations, setEventRegistrations] = useState<Record<string, Registration[]>>({});
  const [loadingRegistrations, setLoadingRegistrations] = useState<Set<string>>(new Set());
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      const clubId = await getCurrentClubId();
      const id = clubId || ensureDemoData();
      const ev = await listEventsForClub(id);
      setEvents(ev);
      setLoading(false);
    };
    init();
  }, []);

  const loadEventRegistrations = async (eventId: string) => {
    if (eventRegistrations[eventId]) return; // Already loaded

    setLoadingRegistrations((prev) => new Set(prev).add(eventId));
    try {
      const regs = await listRegistrations(eventId);
      setEventRegistrations((prev) => ({ ...prev, [eventId]: regs }));
    } catch (error) {
      console.error('Failed to load registrations:', error);
    } finally {
      setLoadingRegistrations((prev) => {
        const updated = new Set(prev);
        updated.delete(eventId);
        return updated;
      });
    }
  };

  // Calculate stats for each event
  const eventStats = useMemo(() => {
    const stats: Record<string, { total: number; approved: number; pending: number; waitlisted: number }> = {};
    events.forEach((event) => {
      const regs = eventRegistrations[event.id] || [];
      stats[event.id] = {
        total: regs.length,
        approved: regs.filter((r) => r.status === 'APPROVED').length,
        pending: regs.filter((r) => r.status === 'REGISTERED').length,
        waitlisted: regs.filter((r) => r.status === 'WAITLISTED').length,
      };
    });
    return stats;
  }, [events, eventRegistrations]);

  // Overall stats
  const overallStats = useMemo(() => {
    let totalRegistrations = 0;
    let totalApproved = 0;
    let totalPending = 0;
    let totalWaitlisted = 0;

    Object.values(eventRegistrations).forEach((regs) => {
      totalRegistrations += regs.length;
      totalApproved += regs.filter((r) => r.status === 'APPROVED').length;
      totalPending += regs.filter((r) => r.status === 'REGISTERED').length;
      totalWaitlisted += regs.filter((r) => r.status === 'WAITLISTED').length;
    });

    return {
      totalEvents: events.length,
      totalRegistrations,
      totalApproved,
      totalPending,
      totalWaitlisted,
    };
  }, [events, eventRegistrations]);

  // Load registrations for visible events
  useEffect(() => {
    events.forEach((event) => {
      loadEventRegistrations(event.id);
    });
  }, [events]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-sky-200 border-t-sky-600 mx-auto mb-4"></div>
          <p className="text-slate-600 text-lg font-medium">Loading events...</p>
          <div className="flex justify-center gap-2 mt-4">
            <div className="w-2 h-2 bg-sky-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-sky-500 rounded-full animate-bounce delay-100"></div>
            <div className="w-2 h-2 bg-sky-600 rounded-full animate-bounce delay-200"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4 py-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Hero Section */}
        <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8 text-white shadow-2xl relative">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full animate-pulse"></div>
            <div className="absolute top-1/2 -left-8 w-24 h-24 bg-white/5 rounded-full animate-bounce"></div>
            <div className="absolute -bottom-4 right-1/4 w-20 h-20 bg-white/10 rounded-full animate-pulse delay-1000"></div>
            <Sparkles className="absolute top-4 right-4 w-6 h-6 text-yellow-300 animate-spin" />
            <Star className="absolute bottom-4 left-4 w-5 h-5 text-yellow-200 animate-ping" />
          </div>
          <div className="relative">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-6 h-6 animate-bounce" />
              <p className="text-lg opacity-90 font-medium">Registration Overview</p>
            </div>
            <h1 className="text-4xl font-bold tracking-tight mt-1 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
              Event Registrations
            </h1>
            <p className="mt-4 max-w-2xl text-base opacity-90 leading-relaxed">
              View and manage student registrations across all your club events.
              Click on any event to see detailed registration management.
            </p>
          </div>
        </div>

        {/* Overall Statistics */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
          {[
            {
              icon: Calendar,
              label: 'Total Events',
              value: overallStats.totalEvents,
              color: 'from-sky-500 to-sky-600',
              bg: 'from-sky-50 to-sky-100',
              text: 'text-sky-700',
            },
            {
              icon: Users,
              label: 'Total Registrations',
              value: overallStats.totalRegistrations,
              color: 'from-indigo-500 to-indigo-600',
              bg: 'from-indigo-50 to-indigo-100',
              text: 'text-indigo-700',
            },
            {
              icon: CheckCircle,
              label: 'Approved',
              value: overallStats.totalApproved,
              color: 'from-emerald-500 to-emerald-600',
              bg: 'from-emerald-50 to-emerald-100',
              text: 'text-emerald-700',
            },
            {
              icon: Clock,
              label: 'Pending',
              value: overallStats.totalPending,
              color: 'from-blue-500 to-blue-600',
              bg: 'from-blue-50 to-blue-100',
              text: 'text-blue-700',
            },
            {
              icon: Activity,
              label: 'Waitlisted',
              value: overallStats.totalWaitlisted,
              color: 'from-amber-500 to-amber-600',
              bg: 'from-amber-50 to-amber-100',
              text: 'text-amber-700',
            },
          ].map((stat, index) => (
            <div
              key={stat.label}
              className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${stat.bg} p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div
                className={`relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:rotate-12`}
              >
                <stat.icon className="h-6 w-6 group-hover:scale-110 transition-transform duration-300" />
              </div>
              <div className="relative mt-4">
                <p className="text-3xl font-bold text-slate-900 group-hover:text-slate-800 transition-colors duration-300">
                  {stat.value}
                </p>
                <p
                  className={`text-sm font-medium mt-1 ${stat.text} group-hover:font-semibold transition-all duration-300`}
                >
                  {stat.label}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Events Grid */}
        <div className="rounded-3xl bg-white p-8 shadow-xl border border-slate-200">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Your Events</h2>
              <p className="text-slate-600">Select an event to manage its registrations</p>
            </div>
            <button
              onClick={() => router.push('/club/events')}
              className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 px-6 py-3 text-sm font-semibold text-white hover:from-sky-600 hover:to-sky-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <Calendar className="h-5 w-5 group-hover:animate-pulse" />
              View All Events
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {events.length === 0 ? (
            <div className="py-16 text-center">
              <div className="relative inline-block">
                <Calendar className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                <div className="absolute -top-1 -right-1">
                  <Heart className="h-6 w-6 text-red-400 animate-ping" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">No events yet</h3>
              <p className="text-slate-500 max-w-md mx-auto mb-6">
                Create your first event to start receiving registrations from students.
              </p>
              <button
                onClick={() => router.push('/club/events/new')}
                className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 px-8 py-4 text-sm font-semibold text-white hover:from-sky-600 hover:to-sky-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <Rocket className="h-5 w-5 group-hover:animate-bounce" />
                Create Your First Event
                <Sparkles className="h-4 w-4 group-hover:animate-spin" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event, index) => {
                const stats = eventStats[event.id] || { total: 0, approved: 0, pending: 0, waitlisted: 0 };
                const isLoading = loadingRegistrations.has(event.id);

                return (
                  <div
                    key={event.id}
                    className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 cursor-pointer ${hoveredCard === event.id ? 'ring-2 ring-sky-400 ring-opacity-50' : ''
                      }`}
                    style={{ animationDelay: `${index * 150}ms` }}
                    onMouseEnter={() => setHoveredCard(event.id)}
                    onMouseLeave={() => setHoveredCard(null)}
                    onClick={() => router.push(`/club/events/${event.id}/registrations`)}
                  >
                    {/* Animated Background Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                    {/* Event Status Badge */}
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${event.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                            : event.status === 'CLOSED'
                              ? 'bg-amber-100 text-amber-700 border border-amber-200'
                              : 'bg-red-100 text-red-700 border border-red-200'
                          }`}
                      >
                        <Activity className="h-3 w-3" />
                        {event.status}
                      </span>
                      <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-sky-500 transition-colors" />
                    </div>

                    {/* Event Title */}
                    <h3 className="font-bold text-slate-900 text-lg mb-2 line-clamp-2 group-hover:text-sky-700 transition-colors duration-300">
                      {event.title}
                    </h3>

                    {/* Event Details */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Calendar className="h-4 w-4 text-sky-500" />
                        {new Date(event.date_time).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <MapPin className="h-4 w-4 text-sky-500" />
                        {event.venue}
                      </div>
                    </div>

                    {/* Registration Stats */}
                    <div className="border-t border-slate-100 pt-4">
                      {isLoading ? (
                        <div className="flex items-center justify-center py-2">
                          <div className="animate-spin rounded-full h-5 w-5 border-2 border-sky-200 border-t-sky-600"></div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="bg-slate-50 rounded-lg p-2">
                            <p className="text-lg font-bold text-slate-900">{stats.total}</p>
                            <p className="text-xs text-slate-500">Total</p>
                          </div>
                          <div className="bg-emerald-50 rounded-lg p-2">
                            <p className="text-lg font-bold text-emerald-700">{stats.approved}</p>
                            <p className="text-xs text-emerald-600">Approved</p>
                          </div>
                          <div className="bg-amber-50 rounded-lg p-2">
                            <p className="text-lg font-bold text-amber-700">{stats.waitlisted}</p>
                            <p className="text-xs text-amber-600">Waitlist</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Button */}
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <button className="w-full inline-flex items-center justify-center gap-2 text-sm font-medium px-4 py-2 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 transition-all duration-300 group/btn">
                        <Users className="h-4 w-4 group-hover/btn:scale-110 transition-transform" />
                        Manage Registrations
                        <ChevronRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                      </button>
                    </div>

                    {/* Hover Effect */}
                    {hoveredCard === event.id && (
                      <div className="absolute top-4 right-4">
                        <Sparkles className="h-5 w-5 text-yellow-400 animate-spin" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Info Section */}
        <div className="bg-gradient-to-r from-sky-50 to-indigo-50 rounded-2xl p-6 border border-sky-100">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center text-white">
                <Zap className="h-6 w-6" />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">How Registration Management Works</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  Students register through the mobile app - registrations appear automatically
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  Review and approve registrations manually or enable auto-approval
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  Manage waitlists and promote students when spots open up
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  Export registration data in CSV, Excel, or PDF formats
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
