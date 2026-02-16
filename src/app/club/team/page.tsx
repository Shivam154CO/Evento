'use client';

import { useEffect, useState } from 'react';
import { getCurrentClubId, ensureDemoData, getClubById, listTeamMembers, addTeamMember, removeTeamMember, TeamMember, listActivityLogs, ActivityLog, addActivityLog } from '../../../../lib/api';
import { Users, Download, Sparkles, Star, Rocket, Zap, Bell, TrendingUp, Heart, Award, Target, Clock, MapPin, BookOpen, Activity, Shield } from 'lucide-react';

export default function ClubTeamPage() {
  const [clubName, setClubName] = useState('Club');
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Volunteer',
    permissions: [] as string[],
    assignedEvents: [] as string[],
    image: '',
    department: '',
    year: '',
    bio: ''
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [currentUserRole, setCurrentUserRole] = useState<string>('President'); // This would come from auth context
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [showActivityLogs, setShowActivityLogs] = useState(false);

  useEffect(() => {
    const load = async () => {
      const clubId = (await getCurrentClubId()) || ensureDemoData();
      const club = await getClubById(clubId);
      setClubName(club?.club_name || 'Club');
      const m = await listTeamMembers(clubId);
      setMembers(m);
      const logs = await listActivityLogs(clubId);
      setActivityLogs(logs);
      setLoading(false);
    };
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    const clubId = (await getCurrentClubId()) || ensureDemoData();
    const mem = await addTeamMember(clubId, { name: form.name, email: form.email, role: form.role, prn: '123456', image: form.image || undefined });
    setMembers((s) => [...s, mem]);
    setForm({ name: '', email: '', phone: '', role: 'Volunteer', permissions: [], assignedEvents: [], image: '', department: '', year: '', bio: '' });
  };

  const handleRemove = async (id: string) => {
    const member = members.find(m => m.id === id);
    if (member?.role === 'President') {
      alert('President cannot be removed. This role is permanent.');
      return;
    }

    setRemovingId(id);
    try {
      await removeTeamMember(id);
      setMembers((s) => s.filter((m) => m.id !== id));
      // Log the activity
      const clubId = (await getCurrentClubId()) || ensureDemoData();
      await addActivityLog(clubId, {
        member_id: 'current-user', // In real app, this would be the current user's ID
        action: 'Removed team member',
        details: `Removed ${member?.name} from ${member?.role} role`
      });
    } finally {
      setRemovingId(null);
    }
  };

  const roleStats = {
    'President': members.filter((m) => m.role === 'President').length,
    'Vice President': members.filter((m) => m.role === 'Vice President').length,
    'Secretary': members.filter((m) => m.role === 'Secretary').length,
    'Coordinator': members.filter((m) => m.role === 'Coordinator').length,
    'Volunteer': members.filter((m) => m.role === 'Volunteer').length,
    'Faculty Coordinator': members.filter((m) => m.role === 'Faculty Coordinator').length,
  };

  const filteredMembers = members.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'President':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'Vice President':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Secretary':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'Coordinator':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Volunteer':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Faculty Coordinator':
        return 'bg-green-50 text-green-700 border-green-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'President':
        return 'Full access to all club features and management';
      case 'Vice President':
        return 'Assist President, manage operations';
      case 'Secretary':
        return 'Handle documentation and communications';
      case 'Coordinator':
        return 'Manage events, registrations, and attendance';
      case 'Volunteer':
        return 'View assigned events only, limited access';
      case 'Faculty Coordinator':
        return 'Faculty oversight and guidance';
      default:
        return 'Basic member access';
    }
  };

  const canAddMembers = ['President', 'Coordinator'].includes(currentUserRole);
  const canRemoveMembers = ['President'].includes(currentUserRole);
  const canViewActivityLogs = ['President', 'Vice President', 'Secretary'].includes(currentUserRole);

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
                <Rocket className="w-6 h-6 animate-bounce" />
                <p className="text-lg opacity-90 font-medium">Team Management Hub</p>
              </div>
              <h1 className="text-5xl font-bold tracking-tight mt-1 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
                Club Team
              </h1>
              <p className="mt-4 max-w-2xl text-base opacity-90 leading-relaxed">
                Build and manage your dream team with our powerful team management dashboard. Assign roles, track activities, and foster collaboration.
              </p>
              <div className="mt-8 flex gap-4">
                <button
                  type="button"
                  className="group inline-flex items-center gap-3 rounded-xl bg-white/20 backdrop-blur-sm px-8 py-4 text-sm font-semibold hover:bg-white/30 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <Zap className="h-5 w-5 group-hover:animate-pulse" />
                  Add Member
                  <Sparkles className="h-4 w-4 group-hover:animate-spin" />
                </button>
                <button
                  type="button"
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6 mb-8">
          {[
            { icon: Users, label: 'Total Members', value: members.length, color: 'from-sky-500 to-sky-600', bg: 'from-sky-50 to-sky-100', text: 'text-sky-700' },
            { icon: Award, label: 'Presidents', value: roleStats['President'], color: 'from-red-500 to-red-600', bg: 'from-red-50 to-red-100', text: 'text-red-700' },
            { icon: Target, label: 'Coordinators', value: roleStats['Coordinator'], color: 'from-purple-500 to-purple-600', bg: 'from-purple-50 to-purple-100', text: 'text-purple-700' },
            { icon: Activity, label: 'Volunteers', value: roleStats['Volunteer'], color: 'from-blue-500 to-blue-600', bg: 'from-blue-50 to-blue-100', text: 'text-blue-700' },
            { icon: BookOpen, label: 'Vice Presidents', value: roleStats['Vice President'], color: 'from-orange-500 to-orange-600', bg: 'from-orange-50 to-orange-100', text: 'text-orange-700' },
            { icon: Shield, label: 'Faculty Coordinators', value: roleStats['Faculty Coordinator'], color: 'from-green-500 to-green-600', bg: 'from-green-50 to-green-100', text: 'text-green-700' },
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

        {canAddMembers && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Add Team Member</h2>
            <p className="text-sm text-slate-500 mb-4">
              Invite new members to your team and assign them a role. Volunteers can only view assigned events.
            </p>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  type="text"
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
                />
                <input
                  required
                  type="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
                />
                <input
                  type="tel"
                  placeholder="Phone (optional)"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
                />
                <input
                  type="url"
                  placeholder="Profile Image URL (optional)"
                  value={form.image}
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
                />
                <select
                  value={form.department}
                  onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
                >
                  <option value="">Select Department (optional)</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Mechanical">Mechanical</option>
                  <option value="Civil">Civil</option>
                  <option value="Other">Other</option>
                </select>
                <select
                  value={form.year}
                  onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
                >
                  <option value="">Select Year (optional)</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
                <select
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
                >
                  <option value="Volunteer">Volunteer</option>
                  <option value="Coordinator">Coordinator</option>
                  <option value="Secretary">Secretary</option>
                  <option value="Vice President">Vice President</option>
                  <option value="President">President</option>
                  <option value="Faculty Coordinator">Faculty Coordinator</option>
                </select>
                <button
                  type="submit"
                  className="rounded-lg bg-sky-600 text-white px-6 py-2 text-sm font-medium hover:bg-sky-700 shadow-md transition-all transform hover:scale-105 active:scale-95"
                >
                  + Invite Member
                </button>
              </div>
              <textarea
                placeholder="Bio / Description (optional)"
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                rows={2}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
              />
            </form>
          </div>
        )}

        {/* Filters and Export with Enhanced Styling */}
        <div className="flex flex-wrap gap-4 text-sm bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
          <div className="inline-flex items-center gap-3 rounded-full bg-slate-50 px-4 py-2 shadow-sm border border-slate-200">
            <span className="text-slate-600 font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Search:
            </span>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-sm placeholder:text-slate-400"
            />
          </div>
          <button
            className="ml-auto inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-3 text-sm font-medium text-white hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          >
            <Download className="h-4 w-4" />
            Export Team
            <Sparkles className="h-4 w-4 animate-pulse" />
          </button>
        </div>

        {/* Team Members Grid with Enhanced Cards */}
        <div className="rounded-3xl bg-white p-8 shadow-xl border border-slate-200">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Team Members ({filteredMembers.length})</h2>
              <p className="text-slate-600">Manage and track all your club team members</p>
            </div>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm animate-pulse">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-12 w-12 bg-slate-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-slate-200 rounded mb-2"></div>
                      <div className="h-3 bg-slate-200 rounded"></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-slate-200 rounded"></div>
                    <div className="h-3 bg-slate-200 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : members.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4"><Users className="h-16 w-16 text-slate-400" /></div>
              <h3 className="text-lg font-medium text-slate-900 mb-2">No team members yet</h3>
              <p className="text-sm text-slate-500">Invite your first member above to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMembers.map((m) => (
                <div key={m.id} className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100">
                  {/* Gradient Background */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                  {/* Header with Role Badge */}
                  <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
                    <div className="flex items-center justify-center relative">
                      <div className="flex flex-col items-center gap-2">
                        <div className="relative">
                          {m.image ? (
                            <img
                              src={m.image}
                              alt={m.name}
                              className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-lg"
                            />
                          ) : (
                            <div className="h-24 w-24 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white/30 flex items-center justify-center text-white font-bold text-3xl shadow-lg">
                              {m.name.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                            </div>
                          )}
                          {/* Online Status Indicator */}
                          <div className="absolute -bottom-1 -right-1 h-6 w-6 bg-green-400 border-4 border-white rounded-full"></div>
                        </div>
                        <div className="text-center">
                          <h3 className="font-bold text-xl text-white mb-1">{m.name}</h3>
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-sm border border-white/30 text-white">
                            {m.role}
                          </span>
                        </div>
                      </div>
                      {canRemoveMembers && m.role !== 'President' && (
                        <button
                          onClick={() => handleRemove(m.id)}
                          disabled={removingId === m.id}
                          className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors disabled:opacity-50"
                        >
                          <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="relative p-6 space-y-4">
                    {/* Contact Information */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <svg className="h-4 w-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-500 font-medium">Email</p>
                          <p className="text-sm text-gray-900 truncate">{m.email}</p>
                        </div>
                      </div>

                      {m.phone && (
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                          <div className="p-2 bg-green-100 rounded-lg">
                            <svg className="h-4 w-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-500 font-medium">Phone</p>
                            <p className="text-sm text-gray-900">{m.phone}</p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                        <div className="p-2 bg-purple-100 rounded-lg">
                          <svg className="h-4 w-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-500 font-medium">Department</p>
                          <p className="text-sm text-gray-900">{m.department || 'Not specified'}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                        <div className="p-2 bg-orange-100 rounded-lg">
                          <svg className="h-4 w-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-500 font-medium">Year</p>
                          <p className="text-sm text-gray-900">{m.year || 'Not specified'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Access Level */}
                    <div className="pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-500 font-medium mb-1">Access Level</p>
                          <p className="text-sm font-semibold text-gray-900">
                            {m.role === 'Volunteer' ? 'Assigned Events Only' : 'All Events'}
                          </p>
                        </div>
                        {m.role === 'President' && (
                          <div className="flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-medium">
                            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                            Permanent
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {canViewActivityLogs && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-slate-900">Activity Logs</h2>
              <button
                onClick={() => setShowActivityLogs(!showActivityLogs)}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                {showActivityLogs ? 'Hide' : 'Show'} Logs
              </button>
            </div>
            {showActivityLogs && (
              <div className="space-y-3">
                {activityLogs.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-4">No activity logs yet.</p>
                ) : (
                  activityLogs.map((log) => (
                    <div key={log.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                      <div className="p-2 bg-blue-100 rounded-full">
                        <svg className="h-4 w-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-900">{log.action}</p>
                        <p className="text-xs text-slate-600">{log.details}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          {new Date(log.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}


