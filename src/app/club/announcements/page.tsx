'use client';

import { useEffect, useState } from 'react';
import {
  getCurrentClubId,
  ensureDemoData,
  listAnnouncements,
  addAnnouncement,
  deleteAnnouncement,
  listEventsForClub,
  type Event,
  type Announcement
} from '../../../../lib/api';
import { Send, X, Bell, Sparkles, Zap, Star, TrendingUp, Activity, Heart, Rocket, Megaphone, Pin, Users, Calendar, Clock } from 'lucide-react';

export default function ClubAnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    content: '',
    event_id: ''
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const clubId = (await getCurrentClubId()) || ensureDemoData();
        const [anns, ev] = await Promise.all([
          listAnnouncements(clubId),
          listEventsForClub(clubId)
        ]);
        setItems(anns);
        setEvents(ev);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return;

    try {
      const clubId = (await getCurrentClubId()) || ensureDemoData();
      const ann = await addAnnouncement(clubId, {
        event_id: form.event_id || null,
        title: form.title,
        content: form.content,
        pinned: false
      });
      setItems((s) => [ann, ...s]);
      setForm({ title: '', content: '', event_id: '' });
    } catch (error) {
      console.error('Failed to add announcement:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this announcement?')) return;

    setDeletingId(id);
    try {
      await deleteAnnouncement(id);
      setItems((s) => s.filter((i) => i.id !== id));
    } catch (error) {
      console.error('Failed to delete announcement:', error);
    } finally {
      setDeletingId(null);
    }
  };

  // Helper to get event title by ID
  const getEventTitle = (eventId: string | null) => {
    if (!eventId) return '📢 Broadcast';
    const event = events.find(e => e.id === eventId);
    return event ? `📌 ${event.title}` : '📌 Event';
  };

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
                <Megaphone className="w-6 h-6 animate-bounce" />
                <p className="text-lg opacity-90 font-medium">Communication Hub</p>
              </div>
              <h1 className="text-5xl font-bold tracking-tight mt-1 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
                Club Announcements
              </h1>
              <p className="mt-4 max-w-2xl text-base opacity-90 leading-relaxed">
                Keep your community informed with timely announcements. Reach all students or target specific events with important updates, reminders, and notifications.
              </p>
              <div className="mt-8 flex gap-4">
                <button
                  onClick={() => document.getElementById('compose-form')?.scrollIntoView({ behavior: 'smooth' })}
                  className="group inline-flex items-center gap-3 rounded-xl bg-white/20 backdrop-blur-sm px-8 py-4 text-sm font-semibold hover:bg-white/30 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <Zap className="h-5 w-5 group-hover:animate-pulse" />
                  Create Announcement
                  <Sparkles className="h-4 w-4 group-hover:animate-spin" />
                </button>
                <button
                  onClick={() => window.location.href = '/club/notifications'}
                  className="inline-flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur-sm px-6 py-4 text-sm font-medium hover:bg-white/20 transition-all duration-300"
                >
                  <Bell className="h-5 w-5" />
                  View Notifications
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Compose Announcement Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Compose Announcement</h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Title *</label>
              <input
                required
                type="text"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g., Event Postponed, Important Update"
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Message *</label>
              <textarea
                required
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                placeholder="Write your announcement here..."
                rows={4}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Target Audience</label>
              <select
                value={form.event_id}
                onChange={(e) => setForm((f) => ({ ...f, event_id: e.target.value }))}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
              >
                <option value="">📢 Broadcast to all events</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    📌 {ev.title} ({ev.mode})
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-500 mt-1">
                {form.event_id
                  ? 'Only students registered to this event will see this announcement'
                  : 'All registered students across all events will see this announcement'}
              </p>
            </div>

            <div className="flex gap-4 pt-6 border-t border-slate-200">
              <button
                type="submit"
                className="group flex items-center justify-center rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 text-white px-8 py-3 text-sm font-semibold hover:from-sky-600 hover:to-sky-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95"
              >
                <Send className="h-5 w-5 mr-2 group-hover:animate-pulse" />
                Post Announcement
                <Sparkles className="h-4 w-4 ml-2 group-hover:animate-spin" />
              </button>
              <button
                type="button"
                onClick={() => setForm({ title: '', content: '', event_id: '' })}
                className="rounded-xl bg-slate-100 text-slate-700 px-8 py-3 text-sm font-medium hover:bg-slate-200 transition-all duration-300 transform hover:scale-105"
              >
                Clear Form
              </button>
            </div>
          </form>
        </div>

        {/* Announcement History */}
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-purple-200">
                <Activity className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Announcement History</h2>
                <p className="text-sm text-slate-600">Track and manage all your announcements</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-slate-900">{items.length}</p>
              <p className="text-sm text-slate-500">Total Announcements</p>
            </div>
          </div>

          {loading ? (
            <div className="py-8 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-sky-600 border-r-transparent"></div>
              <p className="text-sm text-slate-500 mt-2">Loading announcements...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center">
                <Send className="h-6 w-6 text-slate-400" />
              </div>
              <p className="text-sm text-slate-500">No announcements yet.</p>
              <p className="text-xs text-slate-400 mt-1">Create your first announcement above.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 bg-gradient-to-r from-slate-50 to-white p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="text-sm font-semibold text-slate-900 truncate">
                          {item.title}
                        </h3>
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${item.event_id
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-blue-100 text-blue-700'
                            }`}
                        >
                          {getEventTitle(item.event_id)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-2 whitespace-pre-wrap break-words">
                        {item.content}
                      </p>
                      <div className="flex items-center justify-between mt-3">
                        <p className="text-xs text-slate-400">
                          {item.created_at
                            ? new Date(item.created_at).toLocaleString('en-US', {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                            : 'Just now'}
                        </p>
                        {item.pinned && (
                          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                            📌 Pinned
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                      className="flex items-center text-xs font-medium px-3 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 transition-all disabled:opacity-50 whitespace-nowrap ml-2"
                    >
                      {deletingId === item.id ? (
                        <>
                          <div className="h-3 w-3 mr-1 animate-spin rounded-full border-2 border-solid border-red-700 border-r-transparent"></div>
                          Deleting...
                        </>
                      ) : (
                        <>
                          <X className="h-3 w-3 mr-1" /> Delete
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}