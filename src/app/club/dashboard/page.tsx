'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  getCurrentClubId,
  getClubById,
  listEventsForClub,
  listAllRegistrationsForClub,
  ensureDemoData,
  Event,
} from '../../../../lib/api';
import {
  Archive,
  Calendar,
  Users,
  CheckCircle,
  PlusCircle,
  FileText,
  Trophy,
  Bell,
  Zap,
  Clock,
} from 'lucide-react';

function StatCard({ title, value, icon, color }: { title: string; value: number | string; icon: React.ReactNode; color?: string }) {
  return (
    <div className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm border border-slate-100">
      <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${color ?? 'bg-sky-100'} text-sky-700`}>{icon}</div>
      <div>
        <p className="text-xs text-slate-500">{title}</p>
        <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

export default function ClubDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [clubName, setClubName] = useState('');
  const [events, setEvents] = useState<Event[]>([]);
  const [totalRegistrations, setTotalRegistrations] = useState(0);

  useEffect(() => {
    const init = async () => {
      try {
        const clubId = await getCurrentClubId();
        if (clubId && clubId !== '{}' && clubId !== '') {
          const club = await getClubById(clubId);
          setClubName(club?.club_name ?? 'Your Club');
          const [ev, regs] = await Promise.all([
            listEventsForClub(clubId),
            listAllRegistrationsForClub(clubId),
          ]);
          setEvents(ev);
          setTotalRegistrations(regs.length);
        } else {
          const demoId = ensureDemoData();
          if (demoId && demoId !== '{}' && demoId !== '') {
            setClubName('Demo Tech Club');
            const [ev, regs] = await Promise.all([
              listEventsForClub(demoId),
              listAllRegistrationsForClub(demoId),
            ]);
            setEvents(ev);
            setTotalRegistrations(regs.length);
          }
        }
      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const totalEvents = events.length;
  const upcomingEvents = events.filter((e) => new Date(e.date_time) > new Date()).length;
  const pendingAttendance = events.filter((e) => new Date(e.date_time) < new Date() && !e.attendance_locked).length;
  const certificatesIssued = events.filter((e) => e.certificate_enabled && e.status === 'COMPLETED').length;

  const goCreateEvent = () => router.push('/club/events/new');

  const upcoming = [...events]
    .filter((e) => new Date(e.date_time) >= new Date())
    .sort((a, b) => new Date(a.date_time).getTime() - new Date(b.date_time).getTime())
    .slice(0, 5);

  const recentRegs = useMemo(() => {
    return [] as { prn: string; name: string; event: string }[];
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Hero Section - Fixed Positioning Removed */}
        <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8 text-white shadow-2xl relative mb-8">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative flex items-center justify-between gap-6">
            <div className="flex-1">
              <p className="text-lg opacity-90 font-medium">Welcome back,</p>
              <h1 className="text-4xl font-bold tracking-tight mt-1">{clubName || 'Your Club'}</h1>
              <p className="mt-3 max-w-2xl text-base opacity-90 leading-relaxed">
                Manage events, registrations, attendance and certificates with ease. Streamline your club operations with our comprehensive dashboard.
              </p>
              <div className="mt-6 flex gap-4">
                <button 
                  onClick={goCreateEvent} 
                  className="inline-flex items-center gap-3 rounded-xl bg-white/20 backdrop-blur-sm px-6 py-3 text-sm font-semibold hover:bg-white/30 transition-all duration-200 shadow-lg"
                >
                  <PlusCircle className="h-5 w-5" /> Create Event
                </button>
                <button 
                  onClick={() => router.push('/club/events')} 
                  className="inline-flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur-sm px-6 py-3 text-sm font-medium hover:bg-white/20 transition-all duration-200"
                >
                  <Calendar className="h-5 w-5" /> View Events
                </button>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => router.push('/club/notifications')} 
                  className="relative inline-flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur-sm px-4 py-3 text-sm hover:bg-white/20 transition-all duration-200"
                >
                  <Bell className="h-5 w-5" /> Notifications
                  <span className="absolute -top-2 -right-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-xs font-bold shadow-lg">3</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        {!loading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5 mb-8">
            <StatCard title="Total events created" value={totalEvents} icon={<Calendar className="h-6 w-6" />} color="bg-sky-50" />
            <StatCard title="Upcoming events" value={upcomingEvents} icon={<Clock className="h-6 w-6" />} color="bg-emerald-50" />
            <StatCard title="Total registrations" value={totalRegistrations} icon={<FileText className="h-6 w-6" />} color="bg-blue-50" />
            <StatCard title="Pending attendance" value={pendingAttendance} icon={<CheckCircle className="h-6 w-6" />} color="bg-orange-50" />
            <StatCard title="Certificates issued" value={certificatesIssued} icon={<Trophy className="h-6 w-6" />} color="bg-purple-50" />
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Upcoming Events */}
          <div className="lg:col-span-2 rounded-3xl bg-white p-8 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Upcoming Events</h2>
              <button 
                className="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700 hover:bg-sky-100 transition-colors duration-200" 
                onClick={() => router.push('/club/events')}
              >
                View all <Calendar className="h-4 w-4" />
              </button>
            </div>

            {loading ? (
              <div className="py-12 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600 mx-auto"></div>
                <p className="mt-4 text-slate-500">Loading events...</p>
              </div>
            ) : upcoming.length === 0 ? (
              <div className="py-12 text-center">
                <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">No upcoming events found.</p>
                <button 
                  onClick={goCreateEvent} 
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 transition-colors duration-200"
                >
                  <PlusCircle className="h-4 w-4" /> Create your first event
                </button>
              </div>
            ) : (
              <ul className="space-y-4">
                {upcoming.map((e) => (
                  <li 
                    key={e.id} 
                    className="group flex items-center gap-6 rounded-2xl border border-slate-200 p-4 hover:shadow-lg transition-all duration-200 hover:border-sky-200 cursor-pointer"
                    onClick={() => router.push(`/club/events/${e.id}`)}
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-sky-50 group-hover:bg-sky-100 transition-colors duration-200">
                      <Clock className="h-6 w-6 text-sky-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900 text-lg">{e.title}</p>
                      <p className="mt-1 text-sm text-slate-600">
                        {new Date(e.date_time).toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric', 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-6">
            {/* Quick Actions */}
            <div className="rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 gap-3">
                <button 
                  onClick={goCreateEvent} 
                  className="flex items-center gap-3 rounded-xl border-2 border-sky-200 bg-sky-50 px-4 py-3 text-sm font-medium text-sky-700 hover:bg-sky-100 hover:border-sky-300 transition-all duration-200"
                >
                  <PlusCircle className="h-5 w-5" /> Create Event
                </button>
                <button 
                  onClick={() => router.push('/club/registrations')} 
                  className="flex items-center gap-3 rounded-xl border-2 border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700 hover:bg-blue-100 hover:border-blue-300 transition-all duration-200"
                >
                  <FileText className="h-5 w-5" /> View Registrations
                </button>
                <button 
                  onClick={() => router.push('/club/official-attendance')} 
                  className="flex items-center gap-3 rounded-xl border-2 border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700 hover:bg-green-100 hover:border-green-300 transition-all duration-200"
                >
                  <CheckCircle className="h-5 w-5" /> Mark Attendance
                </button>
                <button 
                  onClick={() => router.push('/club/certificates')} 
                  className="flex items-center gap-3 rounded-xl border-2 border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700 hover:bg-amber-100 hover:border-amber-300 transition-all duration-200"
                >
                  <Trophy className="h-5 w-5" /> Manage Certificates
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <Users className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">New registration</p>
                    <p className="text-xs text-slate-500">2 hours ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                  <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">Event completed</p>
                    <p className="text-xs text-slate-500">1 day ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                  <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                    <Trophy className="h-4 w-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">Certificate issued</p>
                    <p className="text-xs text-slate-500">2 days ago</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Analytics Preview */}
            <div className="rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Analytics</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-amber-100 flex items-center justify-center">
                      <Zap className="h-4 w-4 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">Peak Engagement</p>
                      <p className="text-xs text-slate-500">
                        {totalEvents > 0 ? Math.max(1, Math.floor(totalRegistrations / Math.max(1, totalEvents))) + ' regs/event' : 'No data'}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl">
                  Advanced analytics and insights will be available with live data integration.
                </div>
                <button 
                  onClick={() => router.push('/club/analytics')}
                  className="w-full px-4 py-2 text-sm font-medium text-sky-600 hover:text-sky-700 hover:bg-sky-50 rounded-lg transition-colors"
                >
                  View detailed analytics →
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}