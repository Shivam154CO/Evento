'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  getCurrentClubId,
  listEventsForClub,
  listAllRegistrationsForClub,
  listAllAttendanceForClub,
  ensureDemoData,

} from '../../../../lib/api';
import { Calendar, User, Check, X, Trophy, Mail, Bell, CheckCircle, Sparkles, Zap, Star, TrendingUp, Activity, Heart, Rocket, Megaphone, Pin, Users, Clock } from 'lucide-react';

import { ReactNode } from 'react';

interface Notification {
  id: string;
  type: 'registration' | 'attendance' | 'certificate' | 'event' | 'approval';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  icon: string | ReactNode;
  color: string;
}

export default function ClubNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'registration' | 'attendance' | 'certificate'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const clubId = (await getCurrentClubId()) || ensureDemoData();
      const [events, registrations, attendance] = await Promise.all([
        listEventsForClub(clubId),
        listAllRegistrationsForClub(clubId),
        listAllAttendanceForClub(clubId),
      ]);

      const notifs: Notification[] = [];

      // Add event notifications
      events.slice(0, 3).forEach((e) => {
        notifs.push({
          id: `event-${e.id}`,
          type: 'event',
          title: `Event Created: ${e.title}`,
          message: `Your event "${e.title}" has been created and is now ${e.status.toLowerCase()}.`,
          timestamp: new Date(Date.now()),
          read: Math.random() > 0.3,
          icon: <Calendar className="h-4 w-4" />,
          color: 'sky',
        });
      });

      // Add registration notifications
      registrations.slice(0, 3).forEach((r) => {
        const event = events.find((e) => e.id === r.event_id);
        notifs.push({
          id: `reg-${r.id}`,
          type: 'registration',
          title: `New Registration: ${r.name}`,
          message: `${r.name} (${r.prn}) registered for "${event?.title || 'Event'}".`,
          timestamp: new Date(r.registered_at || Date.now()),
          read: Math.random() > 0.4,
          icon: <User className="h-4 w-4" />,
          color: 'blue',
        });
      });

      // Add registration approval notifications
      registrations
        .filter((r) => r.status === 'APPROVED')
        .slice(0, 2)
        .forEach((r) => {
          const event = events.find((e) => e.id === r.event_id);
          notifs.push({
            id: `approval-${r.id}`,
            type: 'approval',
            title: `Registration Approved: ${r.name}`,
            message: `${r.name} has been approved for "${event?.title || 'Event'}".`,
            timestamp: new Date(r.registered_at || Date.now()),
            read: true,
            icon: <Check className="h-4 w-4" />,
            color: 'emerald',
          });
        });

      // Add attendance notifications
      attendance.slice(0, 2).forEach((a) => {
        notifs.push({
          id: `att-${a.id}`,
          type: 'attendance',
          title: `Attendance Marked: ${a.prn}`,
          message: `${a.prn} has been marked as ${a.status === 'PRESENT' ? 'present' : 'absent'}.`,
          timestamp: new Date(Date.now()),
          read: true,
          icon: a.status === 'PRESENT' ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />,
          color: a.status === 'PRESENT' ? 'emerald' : 'red',
        });
      });

      // Add certificate notifications
      attendance
        .filter((a) => a.status === 'PRESENT')
        .slice(0, 2)
        .forEach((a) => {
          notifs.push({
            id: `cert-${a.id}`,
            type: 'certificate',
            title: `Certificate Ready: ${a.prn}`,
            message: `Certificate for ${a.prn} is ready for download.`,
            timestamp: new Date(Date.now()),
            read: Math.random() > 0.5,
            icon: <Trophy className="h-4 w-4" />,
            color: 'purple',
          });
        });

      // Sort by timestamp descending
      notifs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      setNotifications(notifs);
      setLoading(false);
    };
    init();
  }, []);

  const filtered = useMemo(() => {
    let result = notifications;
    if (filter === 'unread') {
      result = result.filter((n) => !n.read);
    } else if (filter !== 'all') {
      result = result.filter((n) => n.type === filter);
    }
    return result;
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleDelete = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string; border: string; icon: string }> = {
      sky: { bg: 'bg-sky-50', border: 'border-sky-200', icon: 'text-sky-600' },
      blue: { bg: 'bg-blue-50', border: 'border-blue-200', icon: 'text-blue-600' },
      emerald: { bg: 'bg-emerald-50', border: 'border-emerald-200', icon: 'text-emerald-600' },
      red: { bg: 'bg-red-50', border: 'border-red-200', icon: 'text-red-600' },
      purple: { bg: 'bg-purple-50', border: 'border-purple-200', icon: 'text-purple-600' },
    };
    return colors[color] || colors.sky;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-sm text-slate-500">Loading notifications...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4 py-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Hero Section with Animated Background */}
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
                <Bell className="w-6 h-6 animate-bounce" />
                <p className="text-lg opacity-90 font-medium">Notification Center</p>
              </div>
              <h1 className="text-5xl font-bold tracking-tight mt-1 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
                Club Notifications
              </h1>
              <p className="mt-4 max-w-2xl text-base opacity-90 leading-relaxed">
                Stay informed with real-time updates on registrations, attendance, approvals, and certificates. Never miss an important event in your club's activities.
              </p>
              <div className="mt-8 flex gap-4">
                <button
                  onClick={() => window.location.href = '/club/events'}
                  className="group inline-flex items-center gap-3 rounded-xl bg-white/20 backdrop-blur-sm px-8 py-4 text-sm font-semibold hover:bg-white/30 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <Calendar className="h-5 w-5 group-hover:animate-pulse" />
                  View Events
                  <Sparkles className="h-4 w-4 group-hover:animate-spin" />
                </button>
                <button
                  onClick={() => window.location.href = '/club/announcements'}
                  className="inline-flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur-sm px-6 py-4 text-sm font-medium hover:bg-white/20 transition-all duration-300"
                >
                  <Megaphone className="h-5 w-5" />
                  Announcements
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        {notifications.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-2xl font-bold text-slate-700">{notifications.length}</p>
              <p className="text-xs text-slate-600 mt-1">Total</p>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 shadow-sm">
              <p className="text-2xl font-bold text-red-700">{unreadCount}</p>
              <p className="text-xs text-red-600 mt-1">Unread</p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 shadow-sm">
              <p className="text-2xl font-bold text-blue-700">{notifications.filter((n) => n.type === 'registration').length}</p>
              <p className="text-xs text-blue-600 mt-1">Registrations</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
              <p className="text-2xl font-bold text-emerald-700">{notifications.filter((n) => n.type === 'attendance').length}</p>
              <p className="text-xs text-emerald-600 mt-1">Attendance</p>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {(['all', 'unread', 'registration', 'attendance', 'certificate'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === f
                  ? 'bg-sky-600 text-white shadow-md'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
            >
              {f === 'all' && <><Mail className="h-4 w-4 mr-2" /> All</>}
              {f === 'unread' && <><Bell className="h-4 w-4 mr-2" /> Unread ({unreadCount})</>}
              {f === 'registration' && <><User className="h-4 w-4 mr-2" /> Registration</>}
              {f === 'attendance' && <><CheckCircle className="h-4 w-4 mr-2" /> Attendance</>}
              {f === 'certificate' && <><Trophy className="h-4 w-4 mr-2" /> Certificates</>}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <p className="text-lg text-slate-500">No notifications</p>
              <p className="text-sm text-slate-400 mt-1">You're all caught up!</p>
            </div>
          ) : (
            filtered.map((notif) => {
              const colorClasses = getColorClasses(notif.color);
              return (
                <div
                  key={notif.id}
                  className={`${colorClasses.bg} border ${colorClasses.border} rounded-xl p-4 ${!notif.read ? 'ring-2 ring-offset-0 ring-sky-400' : ''
                    }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`text-2xl ${colorClasses.icon} flex-shrink-0`}>{notif.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="font-semibold text-slate-900 text-sm">{notif.title}</h3>
                        {!notif.read && (
                          <span className="inline-flex rounded-full h-2 w-2 bg-sky-600 flex-shrink-0 mt-1.5" />
                        )}
                      </div>
                      <p className="text-sm text-slate-600 mb-2">{notif.message}</p>
                      <p className="text-xs text-slate-500">
                        {notif.timestamp.toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {!notif.read && (
                        <button
                          onClick={() => handleMarkAsRead(notif.id)}
                          className="px-2 py-1 text-xs font-medium bg-white/50 hover:bg-white rounded-lg border border-slate-200/50"
                        >
                          Mark read
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(notif.id)}
                        className="px-2 py-1 text-xs font-medium text-red-600 hover:bg-white/50 rounded-lg"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}


