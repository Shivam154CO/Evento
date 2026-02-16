'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import AIAssistant from '../../../../components/AIAssistant';
import {
  getCurrentClubId,
  listEventsForClub,
  listAllRegistrationsForClub,
  listAllAttendanceForClub,
  Event,
  Registration,
  Attendance,
} from '../../../../lib/api';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
  BarChart3,
  Activity,
  Target,
  Clock,
  Award,
  Zap,
  Download,
  Filter,
  RefreshCw,
  Eye,
  UserCheck,
  UserX,
  Sparkles,
  Rocket,
  Heart,
  Star,
  Trophy,
  FileText,
  Bot,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import Papa from 'papaparse';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

type TimeRange = '7d' | '30d' | '90d' | '1y' | 'all';
type ChartType = 'line' | 'bar' | 'pie';

export default function ClubAnalyticsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [clubId, setClubId] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [selectedMetric, setSelectedMetric] = useState<'registrations' | 'attendance' | 'conversion'>('registrations');
  const [chartType, setChartType] = useState<ChartType>('line');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [realTime, setRealTime] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  // Fetch data
  useEffect(() => {
    const init = async () => {
      try {
        const id = await getCurrentClubId();
        if (id && id !== '{}' && id !== '') {
          setClubId(id);
          const [ev, regs, atts] = await Promise.all([
            listEventsForClub(id),
            listAllRegistrationsForClub(id),
            listAllAttendanceForClub(id),
          ]);
          setEvents(ev);
          setRegistrations(regs);
          setAttendance(atts);
        }
      } catch (error) {
        console.error('Error loading analytics data:', error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  // Real-time updates
  useEffect(() => {
    if (!realTime || !clubId) return;

    const interval = setInterval(async () => {
      try {
        const [ev, regs, atts] = await Promise.all([
          listEventsForClub(clubId),
          listAllRegistrationsForClub(clubId),
          listAllAttendanceForClub(clubId),
        ]);
        setEvents(ev);
        setRegistrations(regs);
        setAttendance(atts);
      } catch (error) {
        console.error('Error refreshing analytics:', error);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [realTime, clubId]);

  // Filter events by time range
  const filteredEvents = useMemo(() => {
    let filtered = events;

    // Apply time range filter
    if (timeRange !== 'all') {
      const now = new Date();
      const cutoff = new Date();
      switch (timeRange) {
        case '7d':
          cutoff.setDate(now.getDate() - 7);
          break;
        case '30d':
          cutoff.setDate(now.getDate() - 30);
          break;
        case '90d':
          cutoff.setDate(now.getDate() - 90);
          break;
        case '1y':
          cutoff.setFullYear(now.getFullYear() - 1);
          break;
      }
      filtered = filtered.filter(e => new Date(e.created_at) >= cutoff);
    }

    // Apply category filter
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(e =>
        e.category && selectedCategories.includes(e.category)
      );
    }

    return filtered;
  }, [events, timeRange, selectedCategories]);

  // Calculate all statistics
  const stats = useMemo(() => {
    if (loading || events.length === 0) return null;

    const totalEvents = filteredEvents.length;
    const activeEvents = filteredEvents.filter((e) => e.status === 'ACTIVE').length;
    const closedEvents = filteredEvents.filter((e) => e.status === 'CLOSED').length;
    const totalRegistrations = registrations.length;
    const approvedRegistrations = registrations.filter((r) => r.status === 'APPROVED').length;
    const totalAttendees = attendance.filter((a) => a.status === 'PRESENT').length;
    const conversionRate = totalRegistrations > 0 ? Math.round((totalAttendees / totalRegistrations) * 100) : 0;

    // Event-wise breakdown
    const eventStats = filteredEvents.map((e) => {
      const eventRegs = registrations.filter((r) => r.event_id === e.id);
      const eventAtts = attendance.filter((a) => a.event_id === e.id && a.status === 'PRESENT');
      const dropOffRate = eventRegs.length > 0
        ? Math.round(((eventRegs.length - eventAtts.length) / eventRegs.length) * 100)
        : 0;

      return {
        id: e.id,
        title: e.title,
        registrations: eventRegs.length,
        attendance: eventAtts.length,
        rate: eventRegs.length > 0 ? Math.round((eventAtts.length / eventRegs.length) * 100) : 0,
        dropOffRate,
        views: e.views || 0,
        date: e.date_time,
      };
    });

    // Category breakdown
    const categoryStats: Record<string, { count: number; registrations: number; attendance: number }> = {};
    filteredEvents.forEach((e) => {
      const cat = e.category || 'Uncategorized';
      if (!categoryStats[cat]) {
        categoryStats[cat] = { count: 0, registrations: 0, attendance: 0 };
      }
      categoryStats[cat].count += 1;
      const eventRegs = registrations.filter((r) => r.event_id === e.id);
      const eventAtts = attendance.filter((a) => a.event_id === e.id && a.status === 'PRESENT');
      categoryStats[cat].registrations += eventRegs.length;
      categoryStats[cat].attendance += eventAtts.length;
    });

    // Department-wise participation
    const departmentStats: Record<string, { registrations: number; attendance: number }> = {};
    registrations.forEach((r) => {
      const dept = r.department || 'Unknown';
      if (!departmentStats[dept]) {
        departmentStats[dept] = { registrations: 0, attendance: 0 };
      }
      departmentStats[dept].registrations += 1;
      const hasAttended = attendance.some(
        (a) => a.prn === r.prn && a.event_id === r.event_id && a.status === 'PRESENT'
      );
      if (hasAttended) departmentStats[dept].attendance += 1;
    });

    // Monthly trend (group by month)
    const monthlyTrend: Record<string, { registrations: number; attendance: number }> = {};
    registrations.forEach((r) => {
      const date = new Date(r.registered_at);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyTrend[monthKey]) {
        monthlyTrend[monthKey] = { registrations: 0, attendance: 0 };
      }
      monthlyTrend[monthKey].registrations += 1;
    });

    attendance.forEach((a) => {
      if (a.status === 'PRESENT') {
        const date = new Date(a.timestamp);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        if (monthlyTrend[monthKey]) {
          monthlyTrend[monthKey].attendance += 1;
        }
      }
    });

    const monthlyTrendArray = Object.entries(monthlyTrend)
      .map(([month, data]) => ({
        month,
        registrations: data.registrations,
        attendance: data.attendance,
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6); // Last 6 months

    // Best performing event
    const bestPerformingEvent = eventStats.length > 0
      ? eventStats.sort((a, b) => b.registrations - a.registrations)[0]
      : null;

    // Best performing category
    const bestPerformingCategory = Object.entries(categoryStats).length > 0
      ? Object.entries(categoryStats).sort((a, b) => b[1].registrations - a[1].registrations)[0][0]
      : null;

    return {
      totalEvents,
      activeEvents,
      closedEvents,
      totalRegistrations,
      approvedRegistrations,
      totalAttendees,
      conversionRate,
      eventStats,
      categoryStats,
      departmentStats,
      monthlyTrend: monthlyTrendArray,
      bestPerformingEvent,
      bestPerformingCategory,
    };
  }, [filteredEvents, registrations, attendance, loading]);

  // Chart data
  const chartData = useMemo(() => {
    if (!stats) return [];
    return stats.eventStats.map(e => ({
      name: e.title.length > 20 ? e.title.substring(0, 20) + '...' : e.title,
      value: selectedMetric === 'registrations' ? e.registrations :
        selectedMetric === 'attendance' ? e.attendance : e.rate
    }));
  }, [stats, selectedMetric]);

  // Export functions
  const exportCSV = () => {
    if (!stats) return;
    const data = stats.eventStats;
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = async () => {
    const element = document.getElementById('analytics-content');
    if (element) {
      try {
        const canvas = await html2canvas(element, {
          scale: 2,
          logging: false,
          backgroundColor: '#ffffff',
        });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`analytics-${new Date().toISOString().split('T')[0]}.pdf`);
      } catch (error) {
        console.error('Error generating PDF:', error);
      }
    }
  };

  // Get unique categories for filter
  const availableCategories = useMemo(() => {
    const categories = new Set<string>();
    events.forEach(e => {
      if (e.category) categories.add(e.category);
    });
    return Array.from(categories).sort();
  }, [events]);

  // Colors for pie chart
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-sky-200 border-t-sky-600 mx-auto mb-4"></div>
          <p className="text-slate-500 text-lg">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!clubId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4">
        <div className="max-w-7xl mx-auto py-16 text-center">
          <div className="bg-white rounded-3xl p-12 shadow-xl border border-slate-200">
            <BarChart3 className="h-16 w-16 text-slate-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-slate-900 mb-3">No Club Selected</h2>
            <p className="text-slate-600 mb-8 max-w-md mx-auto">
              Please select or create a club to view analytics.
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

  if (!stats || events.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4">
        <div className="max-w-7xl mx-auto py-16 text-center">
          <div className="bg-white rounded-3xl p-12 shadow-xl border border-slate-200">
            <BarChart3 className="h-16 w-16 text-slate-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-slate-900 mb-3">No Data Available</h2>
            <p className="text-slate-600 mb-8 max-w-md mx-auto">
              Create events and track registrations to see analytics.
            </p>
            <button
              onClick={() => router.push('/club/events/new')}
              className="inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 px-8 py-4 text-sm font-semibold text-white hover:from-sky-600 hover:to-sky-700 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Rocket className="h-5 w-5" />
              Create Event
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8" id="analytics-content">
        {/* AI Assistant Button */}
        <button
          onClick={() => setShowAIAssistant(true)}
          className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-full shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 group"
        >
          <Bot className="w-6 h-6 group-hover:animate-bounce" />
        </button>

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
              <p className="text-lg opacity-90 font-medium">Analytics Dashboard</p>
            </div>
            <h1 className="text-5xl font-bold tracking-tight mt-1 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
              Club Analytics
            </h1>
            <p className="mt-4 max-w-2xl text-base opacity-90 leading-relaxed">
              Comprehensive metrics and insights about your club's events, registrations and attendance.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                onClick={() => setRealTime(!realTime)}
                className={`group inline-flex items-center gap-3 rounded-xl backdrop-blur-sm px-6 py-3 text-sm font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 ${realTime ? 'bg-red-500/20 hover:bg-red-500/30' : 'bg-white/20 hover:bg-white/30'
                  }`}
              >
                <Activity className="h-5 w-5 group-hover:animate-pulse" />
                {realTime ? 'Disable' : 'Enable'} Real-Time
              </button>
              <button
                onClick={exportCSV}
                className="group inline-flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur-sm px-6 py-3 text-sm font-medium hover:bg-white/20 transition-all duration-300"
              >
                <Download className="h-5 w-5" />
                Export CSV
              </button>
              <button
                onClick={exportPDF}
                className="group inline-flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur-sm px-6 py-3 text-sm font-medium hover:bg-white/20 transition-all duration-300"
              >
                <FileText className="h-5 w-5" />
                Export PDF
              </button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-slate-500" />
              <h2 className="text-lg font-semibold text-slate-900">Filters</h2>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="text-slate-500 hover:text-slate-700 transition-colors"
            >
              {showFilters ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>
          </div>

          {showFilters && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Time Range
                </label>
                <select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value as TimeRange)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition"
                >
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                  <option value="1y">Last year</option>
                  <option value="all">All time</option>
                </select>
              </div>

              {availableCategories.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Categories
                  </label>
                  <select
                    multiple
                    value={selectedCategories}
                    onChange={(e) => setSelectedCategories(Array.from(e.target.selectedOptions, o => o.value))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition min-h-[100px]"
                  >
                    {availableCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <p className="text-xs text-slate-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
                </div>
              )}

              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSelectedCategories([]);
                    setTimeRange('30d');
                  }}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-xl border border-sky-200 bg-sky-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <Calendar className="h-5 w-5 text-sky-600" />
              <span className="text-xs font-medium text-sky-600 bg-sky-100 px-2 py-1 rounded-full">
                {stats.activeEvents} active
              </span>
            </div>
            <p className="text-2xl font-bold text-sky-700 mt-3">{stats.totalEvents}</p>
            <p className="text-xs text-sky-600 mt-1">Total Events</p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <Users className="h-5 w-5 text-emerald-600" />
              <span className="text-xs font-medium text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full">
                {stats.approvedRegistrations} approved
              </span>
            </div>
            <p className="text-2xl font-bold text-emerald-700 mt-3">{stats.totalRegistrations}</p>
            <p className="text-xs text-emerald-600 mt-1">Registrations</p>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <UserCheck className="h-5 w-5 text-blue-600" />
              <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                {stats.conversionRate}% rate
              </span>
            </div>
            <p className="text-2xl font-bold text-blue-700 mt-3">{stats.totalAttendees}</p>
            <p className="text-xs text-blue-600 mt-1">Attendees</p>
          </div>

          <div className="rounded-xl border border-purple-200 bg-purple-50 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <Trophy className="h-5 w-5 text-purple-600" />
              <span className="text-xs font-medium text-purple-600 bg-purple-100 px-2 py-1 rounded-full">
                Top category
              </span>
            </div>
            <p className="text-2xl font-bold text-purple-700 mt-3 truncate">
              {stats.bestPerformingCategory || '-'}
            </p>
            <p className="text-xs text-purple-600 mt-1">Best Performing</p>
          </div>
        </div>

        {/* Interactive Chart */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-lg font-semibold text-slate-900">Performance Overview</h2>
            <div className="flex flex-wrap gap-3">
              <select
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value as any)}
                className="px-3 py-2 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-sm"
              >
                <option value="registrations">Registrations</option>
                <option value="attendance">Attendance</option>
                <option value="conversion">Conversion Rate (%)</option>
              </select>
              <select
                value={chartType}
                onChange={(e) => setChartType(e.target.value as ChartType)}
                className="px-3 py-2 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-sm"
              >
                <option value="line">Line Chart</option>
                <option value="bar">Bar Chart</option>
                <option value="pie">Pie Chart</option>
              </select>
            </div>
          </div>

          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'line' ? (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '0.5rem',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#0284c7"
                    strokeWidth={2}
                    dot={{ r: 4, fill: '#0284c7' }}
                    activeDot={{ r: 6, fill: '#0369a1' }}
                    name={selectedMetric === 'registrations' ? 'Registrations' :
                      selectedMetric === 'attendance' ? 'Attendance' : 'Conversion Rate %'}
                  />
                </LineChart>
              ) : chartType === 'bar' ? (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '0.5rem',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="value"
                    fill="#0284c7"
                    radius={[4, 4, 0, 0]}
                    name={selectedMetric === 'registrations' ? 'Registrations' :
                      selectedMetric === 'attendance' ? 'Attendance' : 'Conversion Rate %'}
                  />
                </BarChart>
              ) : (
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                    outerRadius={150}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Performance Insights Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Best Performing Event */}
          {stats.bestPerformingEvent && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="h-5 w-5 text-yellow-500" />
                <h2 className="text-lg font-semibold text-slate-900">Best Performing Event</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-slate-900">{stats.bestPerformingEvent.title}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(stats.bestPerformingEvent.date).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-sky-50 rounded-lg">
                    <p className="text-lg font-bold text-sky-700">{stats.bestPerformingEvent.registrations}</p>
                    <p className="text-xs text-sky-600">Registrations</p>
                  </div>
                  <div className="text-center p-3 bg-emerald-50 rounded-lg">
                    <p className="text-lg font-bold text-emerald-700">{stats.bestPerformingEvent.attendance}</p>
                    <p className="text-xs text-emerald-600">Attendees</p>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-slate-600">Attendance Rate</span>
                    <span className="text-sm font-bold text-emerald-600">{stats.bestPerformingEvent.rate}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2.5">
                    <div
                      className="bg-emerald-500 h-2.5 rounded-full"
                      style={{ width: `${stats.bestPerformingEvent.rate}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Category Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <PieChart className="h-5 w-5 text-purple-500" />
              <h2 className="text-lg font-semibold text-slate-900">Category Breakdown</h2>
            </div>
            <div className="space-y-4">
              {Object.entries(stats.categoryStats)
                .sort((a, b) => b[1].registrations - a[1].registrations)
                .slice(0, 5)
                .map(([category, data]) => {
                  const percentage = Math.round((data.registrations / stats.totalRegistrations) * 100);
                  return (
                    <div key={category}>
                      <div className="flex justify-between items-center mb-1">
                        <p className="text-sm font-medium text-slate-900 truncate">{category}</p>
                        <p className="text-xs text-slate-600">{data.registrations} regs ({percentage}%)</p>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                          className="bg-purple-500 h-2 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Monthly Trend */}
        {stats.monthlyTrend.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Monthly Trend</h2>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="registrations" stroke="#0284c7" strokeWidth={2} name="Registrations" />
                  <Line type="monotone" dataKey="attendance" stroke="#10b981" strokeWidth={2} name="Attendance" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Event-wise Breakdown Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">Event-wise Breakdown</h2>
          </div>

          {stats.eventStats.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-500">No events match your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Event</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Registrations</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Attendance</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Rate</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Drop-off</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {stats.eventStats.map((event, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-900">{event.title}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-700">{event.registrations}</td>
                      <td className="px-6 py-4 text-slate-700">{event.attendance}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${event.rate >= 80 ? 'bg-emerald-100 text-emerald-700' :
                          event.rate >= 60 ? 'bg-blue-100 text-blue-700' :
                            event.rate >= 40 ? 'bg-amber-100 text-amber-700' :
                              'bg-red-100 text-red-700'
                          }`}>
                          {event.rate}%
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-slate-600">{event.dropOffRate}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Key Insights */}
        <div className="bg-gradient-to-r from-sky-50 to-blue-50 rounded-2xl border border-sky-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-semibold text-slate-900">Key Insights</h2>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <span className="text-sky-600 mt-1">•</span>
              <span>Overall conversion rate is <strong className="text-sky-700">{stats.conversionRate}%</strong></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-sky-600 mt-1">•</span>
              <span><strong className="text-sky-700">{stats.activeEvents}</strong> active event(s) out of <strong>{stats.totalEvents}</strong> total</span>
            </li>
            {stats.bestPerformingCategory && (
              <li className="flex items-start gap-2">
                <span className="text-sky-600 mt-1">•</span>
                <span>Most popular category: <strong className="text-sky-700">{stats.bestPerformingCategory}</strong></span>
              </li>
            )}
            {stats.bestPerformingEvent && (
              <li className="flex items-start gap-2">
                <span className="text-sky-600 mt-1">•</span>
                <span>Best event: <strong className="text-sky-700">{stats.bestPerformingEvent.title}</strong> with {stats.bestPerformingEvent.registrations} registrations</span>
              </li>
            )}
          </ul>
        </div>

        {/* AI Assistant Modal */}
        {showAIAssistant && (
          <AIAssistant
            events={events}
            registrations={registrations}
            attendance={attendance}
            onClose={() => setShowAIAssistant(false)}
          />
        )}
      </div>
    </div>
  );
}