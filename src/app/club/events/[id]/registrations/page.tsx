'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  getEventById,
  listRegistrations,
  Registration,
  Event,
} from '../../../../../../lib/api';

import {
  exportToCSV,
  exportToExcel,
  exportToPDF,
  getUniqueDepartments,
  getUniqueYears,
  filterRegistrations,
  calculateStats,
} from '../../../../../../lib/export-utils';
import {
  Search,
  Download,
  FileText,
  Users,
  Clock,
  Filter,
  Sparkles,
  Heart,
  Award,
  ChevronLeft,
  Printer,
  FileSpreadsheet,
  FileCode,
  RotateCcw,
  Calendar,
  MapPin,
  UserCheck,
} from 'lucide-react';


export default function EventRegistrationsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const eventId = params?.id;

  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState<Event | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);


  // Search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'REGISTERED' | 'APPROVED' | 'WAITLISTED' | 'REJECTED'>('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');

  // UI states
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Load event and registrations
  useEffect(() => {
    const load = async () => {
      if (!eventId) return;
      try {
        const [eventData, regsData] = await Promise.all([
          getEventById(eventId),
          listRegistrations(eventId),
        ]);
        setEvent(eventData);
        setRegistrations(regsData);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [eventId]);

  // Real-time updates via BroadcastChannel
  useEffect(() => {
    if (typeof window === 'undefined' || !eventId) return;
    const channel = (window as any).BroadcastChannel
      ? new (window as any).BroadcastChannel('ce-realtime')
      : null;
    const onMessage = (ev: any) => {
      const data = ev?.data || ev;
      if (!data || !data.type) return;
      if (data.type === 'registration_added') {
        const reg: Registration = data.payload;
        if (reg.event_id === eventId) {
          setRegistrations((prev) =>
            prev.some((r) => r.id === reg.id) ? prev : [...prev, reg]
          );
        }
      }
    };
    if (channel) channel.onmessage = onMessage;
    const storageHandler = (e: StorageEvent) => {
      if (e.key !== 'ce-realtime:last' || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        onMessage({ data: parsed });
      } catch {}
    };
    window.addEventListener('storage', storageHandler);
    return () => {
      try {
        if (channel) channel.close();
      } catch {}
      window.removeEventListener('storage', storageHandler);
    };
  }, [eventId]);

  // Filtered registrations
  const filteredRegistrations = useMemo(() => {
    return filterRegistrations(
      registrations,
      searchTerm,
      statusFilter,
      departmentFilter,
      yearFilter
    );
  }, [registrations, searchTerm, statusFilter, departmentFilter, yearFilter]);

  // Statistics
  const stats = useMemo(() => calculateStats(registrations), [registrations]);

  // Unique values for filters
  const departments = useMemo(() => getUniqueDepartments(registrations), [registrations]);
  const years = useMemo(() => getUniqueYears(registrations), [registrations]);

  // Export handlers

  const handleExportCSV = () => {
    exportToCSV(filteredRegistrations, `${event?.title || 'event'}-registrations`);
  };

  const handleExportExcel = () => {
    exportToExcel(filteredRegistrations, `${event?.title || 'event'}-registrations`);
  };

  const handleExportPDF = () => {
    exportToPDF(filteredRegistrations, event?.title || 'Event', `${event?.title || 'event'}-registrations`);
  };

  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('ALL');
    setDepartmentFilter('ALL');
    setYearFilter('ALL');
  };

  if (loading) {

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-sky-200 border-t-sky-600 mx-auto mb-4"></div>
          <p className="text-slate-600 text-lg font-medium">Loading registrations...</p>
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
        {/* Back Button */}
        <button
          onClick={() => router.push('/club/events')}
          className="group inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to Events
        </button>

        {/* Hero Section */}
        <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8 text-white shadow-2xl relative">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full animate-pulse"></div>
            <div className="absolute top-1/2 -left-8 w-24 h-24 bg-white/5 rounded-full animate-bounce"></div>
            <div className="absolute -bottom-4 right-1/4 w-20 h-20 bg-white/10 rounded-full animate-pulse delay-1000"></div>
            <Sparkles className="absolute top-4 right-4 w-6 h-6 text-yellow-300 animate-spin" />
            <Award className="absolute bottom-4 left-4 w-5 h-5 text-yellow-200 animate-ping" />
          </div>
          <div className="relative">
            <div className="flex items-center gap-2 mb-2">
              <UserCheck className="w-6 h-6 animate-bounce" />
              <p className="text-lg opacity-90 font-medium">Event Registration Management</p>
            </div>
            <h1 className="text-4xl font-bold tracking-tight mt-1 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
              {event?.title || 'Event Registrations'}
            </h1>
            <p className="mt-4 max-w-2xl text-base opacity-90 leading-relaxed">
              Manage student registrations, approve participants, handle waitlists, and export data.
              Registrations come directly from the student mobile app.
            </p>
            {event && (
              <div className="mt-6 flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
                  <Calendar className="h-4 w-4" />
                  {new Date(event.date_time).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </div>
                <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
                  <MapPin className="h-4 w-4" />
                  {event.venue}
                </div>
                <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
                  <Users className="h-4 w-4" />
                  {stats.total} / {event.limit} registered
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
          {[
            {
              icon: Users,
              label: 'Total',
              value: stats.total,
              color: 'from-sky-500 to-sky-600',
              bg: 'from-sky-50 to-sky-100',
              text: 'text-sky-700',
            },
            {
              icon: UserCheck,
              label: 'Approved',
              value: stats.approved,
              color: 'from-emerald-500 to-emerald-600',
              bg: 'from-emerald-50 to-emerald-100',
              text: 'text-emerald-700',
            },
            {
              icon: Clock,
              label: 'Pending',
              value: stats.registered,
              color: 'from-blue-500 to-blue-600',
              bg: 'from-blue-50 to-blue-100',
              text: 'text-blue-700',
            },
            {
              icon: Users,
              label: 'Waitlisted',
              value: stats.waitlisted,
              color: 'from-amber-500 to-amber-600',
              bg: 'from-amber-50 to-amber-100',
              text: 'text-amber-700',
            },
            {
              icon: Users,
              label: 'Rejected',
              value: stats.rejected,
              color: 'from-red-500 to-red-600',
              bg: 'from-red-50 to-red-100',
              text: 'text-red-700',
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

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, or PRN..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 transition-all text-sm"
                />
              </div>

              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl border transition-all ${
                  showFilters
                    ? 'bg-sky-50 border-sky-200 text-sky-700'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Filter className="h-4 w-4" />
                Filters
                {(statusFilter !== 'ALL' || departmentFilter !== 'ALL' || yearFilter !== 'ALL') && (
                  <span className="ml-1 bg-sky-500 text-white text-xs rounded-full px-2 py-0.5">
                    {[statusFilter, departmentFilter, yearFilter].filter((f) => f !== 'ALL').length}
                  </span>
                )}
              </button>

              {/* Clear Filters */}
              {(searchTerm || statusFilter !== 'ALL' || departmentFilter !== 'ALL' || yearFilter !== 'ALL') && (
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all"
                >
                  <RotateCcw className="h-4 w-4" />
                  Clear
                </button>
              )}
            </div>

            {/* Expanded Filters */}
            {showFilters && (
              <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Department Filter */}

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Department</label>
                  <select
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 text-sm"
                  >
                    <option value="ALL">All Departments</option>
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Year Filter */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Year</label>
                  <select
                    value={yearFilter}
                    onChange={(e) => setYearFilter(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 text-sm"
                  >
                    <option value="ALL">All Years</option>
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Export Buttons */}
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-3">
            <span className="text-sm font-medium text-slate-600 mr-2 flex items-center">
              <Download className="h-4 w-4 mr-1" />
              Export:
            </span>
            <button
              onClick={handleExportCSV}
              disabled={!filteredRegistrations.length}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileCode className="h-4 w-4 text-green-600" />
              CSV
            </button>
            <button
              onClick={handleExportExcel}
              disabled={!filteredRegistrations.length}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              Excel
            </button>
            <button
              onClick={handleExportPDF}
              disabled={!filteredRegistrations.length}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileText className="h-4 w-4 text-red-600" />
              PDF
            </button>
            <button
              onClick={() => window.print()}
              disabled={!filteredRegistrations.length}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Printer className="h-4 w-4 text-slate-600" />
              Print
            </button>
          </div>

          {/* Results Count */}
          <div className="px-6 py-3 bg-white border-b border-slate-200 text-sm text-slate-600">
            Showing <span className="font-semibold text-slate-900">{filteredRegistrations.length}</span> of{' '}
            <span className="font-semibold text-slate-900">{registrations.length}</span> registrations
            {(searchTerm || statusFilter !== 'ALL' || departmentFilter !== 'ALL' || yearFilter !== 'ALL') && (
              <span className="text-sky-600"> (filtered)</span>
            )}
          </div>

          {/* Registrations Table */}
          <div className="overflow-x-auto">
            {filteredRegistrations.length === 0 ? (
              <div className="py-16 text-center">
                <div className="relative inline-block">
                  <Users className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                  <div className="absolute -top-1 -right-1">
                    <Heart className="h-6 w-6 text-red-400 animate-ping" />
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No registrations found</h3>
                <p className="text-slate-500 max-w-md mx-auto">
                  {registrations.length === 0
                    ? 'No students have registered for this event yet. Registrations will appear here when students register through the mobile app.'
                    : 'No registrations match your current filters. Try adjusting your search or filter criteria.'}
                </p>
                {registrations.length > 0 && (
                  <button
                    onClick={clearFilters}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-500 text-white hover:bg-sky-600 transition-all text-sm font-medium"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider w-32">
                      PRN
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider w-40">
                      Department
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider w-24">
                      Year
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider w-40">
                      Registered
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRegistrations.map((registration) => (
                    <tr
                      key={registration.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded">
                          {registration.prn}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center text-white text-xs font-semibold shrink-0">
                            {registration.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')
                              .toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-slate-900 truncate">{registration.name}</div>
                            <div className="text-xs text-slate-500 truncate">{registration.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-slate-700">{registration.department}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded-full">
                          {registration.year}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {new Date(registration.registered_at).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="text-center text-sm text-slate-500">
          <p>Registrations are automatically synced from the student mobile app.</p>
          <p className="mt-1">Last updated: {new Date().toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}
