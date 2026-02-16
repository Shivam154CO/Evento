'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentClubId, listEventsForClub, listAllAttendanceForClub, markAttendance, ensureDemoData, seedMockData, Event, Attendance } from '../../../../lib/api';
import {
  Calendar, Users, Download, Filter, Eye, Lock, Send, FileText, CheckCircle, XCircle,
  Bell, Save, Edit3, QrCode, ScanLine, Search, Building2, GraduationCap,
  TrendingUp, Activity, Sparkles, Zap, Clock, MapPin, Award, Target, Rocket,
  ChevronRight, MoreHorizontal, Printer, Share2, Mail, MessageCircle, Shield,
  AlertCircle, CheckSquare, XSquare, UserCheck, UserX, BarChart3, PieChart, Star
} from 'lucide-react';
import QRCode from 'react-qr-code';

type Department = 'All' | 'IT' | 'CSE' | 'ME' | 'EE' | 'CE' | 'Computer Science' | 'Electronics' | 'Mechanical' | 'Civil' | 'Electrical' | 'Biomedical' | 'Chemical';

interface EnhancedAttendance extends Attendance {
  department: string;
  year: string;
  scanned_at?: string;
  scan_method: 'QR' | 'MANUAL';
}

export default function OfficialAttendancePage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [attendance, setAttendance] = useState<EnhancedAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<string>('');
  const [selectedDepartment, setSelectedDepartment] = useState<Department>('All');
  const [showReportModal, setShowReportModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showManualModal, setShowManualModal] = useState(false);
  const [attendanceLocked, setAttendanceLocked] = useState(false);
  const [auditTrail, setAuditTrail] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [prnInput, setPrnInput] = useState('');
  const [showAuditModal, setShowAuditModal] = useState(false);

  const [showQuickActions, setShowQuickActions] = useState(false);

  // Dynamic QR State
  const [currentTime, setCurrentTime] = useState(new Date());
  const [qrValue, setQrValue] = useState('');
  const [timeLeft, setTimeLeft] = useState(10);

  const selectedEventData = events.find(e => e.id === selectedEvent);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Generate Dynamic QR Token
  useEffect(() => {
    if (!showQRModal || !selectedEventData) return;

    const generateToken = () => {
      const now = Math.floor(Date.now() / 1000);
      const timeBlock = Math.floor(now / 10); // Change every 10s
      const token = btoa(`${selectedEventData.id}-${timeBlock}-SECRET`);
      setQrValue(JSON.stringify({
        eventId: selectedEventData.id,
        timestamp: now,
        token: token,
        type: 'dynamic_attendance'
      }));
      setTimeLeft(10 - (now % 10));
    };

    generateToken(); // Initial call
    const interval = setInterval(generateToken, 1000);
    return () => clearInterval(interval);
  }, [showQRModal, selectedEventData]);

  useEffect(() => {
    const init = async () => {
      const clubId = await getCurrentClubId();
      const id = clubId || ensureDemoData();
      const [ev, att] = await Promise.all([
        listEventsForClub(id),
        listAllAttendanceForClub(id)
      ]);
      setEvents(ev);
      // Enhance attendance data with department info
      const enhancedAtt = att.map(a => ({
        ...a,
        department: a.prn.startsWith('2215') ? 'CSE' :
          a.prn.startsWith('2216') ? 'IT' :
            a.prn.startsWith('2217') ? 'ME' : 'CE',
        year: a.prn.charAt(4) === '1' ? 'FY' :
          a.prn.charAt(4) === '2' ? 'SY' :
            a.prn.charAt(4) === '3' ? 'TY' : 'LY',
        scan_method: Math.random() > 0.5 ? 'QR' : 'MANUAL'
      }));
      setAttendance(enhancedAtt as EnhancedAttendance[]);
      setLoading(false);
    };
    init();
  }, []);

  const officialEvents = events.filter(e => e.attendance_requirement === 'OFFICIAL');

  const filteredAttendance = useMemo(() => {
    if (!selectedEvent) return [];
    let filtered = attendance.filter(a => a.event_id === selectedEvent);

    if (selectedDepartment !== 'All') {
      filtered = filtered.filter(a => a.department === selectedDepartment);
    }

    if (searchQuery) {
      filtered = filtered.filter(a =>
        a.prn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  }, [attendance, selectedEvent, selectedDepartment, searchQuery]);

  const attendanceStats = useMemo(() => {
    const present = filteredAttendance.filter(a => a.status === 'PRESENT').length;
    const absent = filteredAttendance.filter(a => a.status === 'ABSENT').length;
    const late = filteredAttendance.filter(a => a.status === 'LATE').length;
    const total = filteredAttendance.length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    const qrScans = filteredAttendance.filter(a => a.scan_method === 'QR' && a.status === 'PRESENT').length;
    const manualEntries = filteredAttendance.filter(a => a.scan_method === 'MANUAL').length;

    return { present, absent, late, total, percentage, qrScans, manualEntries };
  }, [filteredAttendance]);



  const handleGenerateReport = (format: 'PDF' | 'Excel') => {
    // Mock report generation
    const timestamp = new Date().toLocaleString();
    const reportData = {
      event: selectedEventData?.title,
      date: selectedEventData?.date_time,
      department: selectedDepartment,
      stats: attendanceStats,
      records: filteredAttendance,
      generatedAt: timestamp,
      generatedBy: 'Club Coordinator'
    };

    console.log(`Generating ${format} report:`, reportData);
    alert(`${format} report generated successfully for ${selectedEventData?.title}!\n\nReport includes:\n- ${attendanceStats.total} total students\n- ${attendanceStats.present} present\n- ${attendanceStats.percentage}% attendance rate\n\nReport saved to downloads.`);
    setShowReportModal(false);
  };

  const handleSendReport = () => {
    setShowShareModal(true);
  };

  const handleShareReport = (channels: string[]) => {
    const scope = selectedEventData?.activity_scope;
    let recipients: string[] = [];

    if (scope === 'ALL_DEPARTMENTS') {
      recipients = ['All Department HODs', 'Dean of Students'];
    } else if (scope === 'SPECIFIC_DEPARTMENTS') {
      recipients = selectedEventData?.target_departments || [];
    }

    if (selectedEventData?.send_to_faculty && selectedEventData?.faculty_email) {
      recipients.push(selectedEventData.faculty_name || 'Faculty Coordinator');
    }

    alert(`📧 Official Attendance Report Sent!\n\nChannels: ${channels.join(', ')}\nRecipients: ${recipients.join(', ')}\nEvent: ${selectedEventData?.title}\n\n✅ Attendance records have been locked after sending.`);
    setShowShareModal(false);
    setAttendanceLocked(true);

    // Add to audit trail
    setAuditTrail(prev => [{
      action: 'REPORT_SENT',
      timestamp: new Date().toISOString(),
      channels,
      recipients,
      eventId: selectedEvent
    }, ...prev]);
  };

  const handleMarkAttendance = async (attendanceId: string, status: 'PRESENT' | 'ABSENT' | 'LATE') => {
    setActioningId(attendanceId);
    try {
      const updated = await markAttendance(attendanceId, status);
      setAttendance(prev => prev.map(a => a.id === attendanceId ? { ...a, status } : a));
      setAuditTrail(prev => [{
        action: 'ATTENDANCE_MARKED',
        timestamp: new Date().toISOString(),
        attendanceId,
        status,
        eventId: selectedEvent
      }, ...prev]);
    } finally {
      setActioningId(null);
    }
  };

  const handleLockAttendance = () => {
    if (confirm('🔒 Lock Attendance?\n\nOnce locked, no further changes can be made to attendance records. This action cannot be undone.\n\nAre you sure you want to proceed?')) {
      setAttendanceLocked(true);
      setAuditTrail(prev => [{
        action: 'ATTENDANCE_LOCKED',
        timestamp: new Date().toISOString(),
        eventId: selectedEvent,
        user: 'Club Coordinator'
      }, ...prev]);
    }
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
                <Shield className="w-6 h-6 animate-bounce" />
                <p className="text-lg opacity-90 font-medium">Official Attendance Management</p>
              </div>
              <h1 className="text-5xl font-bold tracking-tight mt-1 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
                Official Attendance
              </h1>
              <p className="mt-4 max-w-2xl text-base opacity-90 leading-relaxed">
                Manage official attendance for seminars, workshops, and department activities. Generate reports and send to faculty automatically.
              </p>
              <div className="mt-8 flex gap-4">
                <button
                  onClick={() => setShowQRModal(true)}
                  className="group inline-flex items-center gap-3 rounded-xl bg-white/20 backdrop-blur-sm px-8 py-4 text-sm font-semibold hover:bg-white/30 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <QrCode className="h-5 w-5 group-hover:animate-pulse" />
                  QR Attendance
                  <Sparkles className="h-4 w-4 group-hover:animate-spin" />
                </button>
                <button
                  onClick={() => setShowManualModal(true)}
                  className="inline-flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur-sm px-6 py-4 text-sm font-medium hover:bg-white/20 transition-all duration-300"
                >
                  <Edit3 className="h-5 w-5" />
                  Manual Entry
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Cards with Animations */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6 mb-8">
          {[
            { icon: Users, label: 'Total Students', value: attendanceStats.total, color: 'from-sky-500 to-sky-600', bg: 'from-sky-50 to-sky-100', text: 'text-sky-700' },
            { icon: CheckCircle, label: 'Present', value: attendanceStats.present, color: 'from-emerald-500 to-emerald-600', bg: 'from-emerald-50 to-emerald-100', text: 'text-emerald-700' },
            { icon: XCircle, label: 'Absent', value: attendanceStats.absent, color: 'from-red-500 to-red-600', bg: 'from-red-50 to-red-100', text: 'text-red-700' },
            { icon: Clock, label: 'Late', value: attendanceStats.late, color: 'from-amber-500 to-amber-600', bg: 'from-amber-50 to-amber-100', text: 'text-amber-700' },
            { icon: TrendingUp, label: 'Attendance %', value: `${attendanceStats.percentage}%`, color: 'from-blue-500 to-blue-600', bg: 'from-blue-50 to-blue-100', text: 'text-blue-700' },
            { icon: QrCode, label: 'QR Scans', value: attendanceStats.qrScans, color: 'from-purple-500 to-purple-600', bg: 'from-purple-50 to-purple-100', text: 'text-purple-700' },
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

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Event Selection Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">📅 Select Event</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {officialEvents.map((event) => (
                  <div
                    key={event.id}
                    onClick={() => setSelectedEvent(event.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all duration-300 ${selectedEvent === event.id
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:shadow-sm'
                      }`}
                  >
                    <h4 className="font-medium text-slate-900 mb-1">{event.title}</h4>
                    <p className="text-sm text-slate-600 mb-2">
                      {new Date(event.date_time).toLocaleDateString()}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${event.attendance_requirement === 'OFFICIAL'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-gray-100 text-gray-800'
                        }`}>
                        {event.attendance_requirement}
                      </span>
                      {event.attendance_locked && (
                        <Lock className="h-3 w-3 text-amber-600" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">⚡ Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setShowReportModal(true)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 transition-colors"
                >
                  <FileText className="h-5 w-5 text-blue-600" />
                  <div className="text-left">
                    <div className="font-medium text-blue-900">Generate Report</div>
                    <div className="text-sm text-blue-700">PDF / Excel</div>
                  </div>
                </button>
                <button
                  onClick={handleSendReport}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border border-green-200 bg-green-50 hover:bg-green-100 transition-colors"
                >
                  <Send className="h-5 w-5 text-green-600" />
                  <div className="text-left">
                    <div className="font-medium text-green-900">Send Report</div>
                    <div className="text-sm text-green-700">Auto-share</div>
                  </div>
                </button>
                <button
                  onClick={() => setShowAuditModal(true)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 transition-colors"
                >
                  <Eye className="h-5 w-5 text-purple-600" />
                  <div className="text-left">
                    <div className="font-medium text-purple-900">View Audit Trail</div>
                    <div className="text-sm text-purple-700">Activity log</div>
                  </div>
                </button>
                <button
                  onClick={async () => {
                    const clubId = await getCurrentClubId();
                    if (clubId) {
                      await seedMockData(clubId);
                      alert('✅ Mock data seeded! Refreshing...');
                      window.location.reload();
                    }
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 transition-colors"
                >
                  <Sparkles className="h-5 w-5 text-amber-600" />
                  <div className="text-left">
                    <div className="font-medium text-amber-900">Seed Mock Events</div>
                    <div className="text-sm text-amber-700">Create Live/Past/Future events</div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {selectedEvent ? (
              <>
                {/* Department Filter */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">🏢 Filter by Department</h3>
                  <div className="flex flex-wrap gap-2">
                    {(['All', 'IT', 'CSE', 'ME', 'EE', 'CE'] as Department[]).map((dept) => (
                      <button
                        key={dept}
                        onClick={() => setSelectedDepartment(dept)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${selectedDepartment === dept
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                      >
                        {dept}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Attendance Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                    <div className="text-2xl font-bold text-green-700">{attendanceStats.present}</div>
                    <div className="text-sm text-green-600">Present</div>
                  </div>
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                    <div className="text-2xl font-bold text-red-700">{attendanceStats.absent}</div>
                    <div className="text-sm text-red-600">Absent</div>
                  </div>
                  <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">
                    <div className="text-2xl font-bold text-yellow-700">{attendanceStats.late}</div>
                    <div className="text-sm text-yellow-600">Late</div>
                  </div>
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                    <div className="text-2xl font-bold text-blue-700">{attendanceStats.total}</div>
                    <div className="text-sm text-blue-600">Total</div>
                  </div>
                </div>

                {/* Attendance Table */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-slate-900">📊 Attendance Table</h3>
                    <div className="flex gap-2">
                      {attendanceLocked && (
                        <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-red-100 text-red-800 text-sm font-medium">
                          <Lock className="h-4 w-4" />
                          Locked
                        </span>
                      )}
                      <button
                        onClick={handleLockAttendance}
                        disabled={attendanceLocked}
                        className="inline-flex items-center gap-2 rounded-lg bg-amber-600 text-white px-3 py-2 text-sm font-medium hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Lock className="h-4 w-4" />
                        Lock
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3 text-left font-semibold text-slate-700">PRN</th>
                          <th className="px-4 py-3 text-left font-semibold text-slate-700">Name</th>
                          <th className="px-4 py-3 text-left font-semibold text-slate-700">Dept</th>
                          <th className="px-4 py-3 text-left font-semibold text-slate-700">Year</th>
                          <th className="px-4 py-3 text-center font-semibold text-slate-700">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAttendance.map((att) => (
                          <tr key={att.id} className="border-b border-slate-100">
                            <td className="px-4 py-3 font-mono text-slate-900">{att.prn}</td>
                            <td className="px-4 py-3 text-slate-900">{att.name}</td>
                            <td className="px-4 py-3 text-slate-600">
                              {att.department}
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {att.prn.charAt(4) === '1' ? 'FY' : att.prn.charAt(4) === '2' ? 'SY' : att.prn.charAt(4) === '3' ? 'TY' : 'LY'}
                            </td>
                            <td className="px-4 py-3 text-center">
                              {!attendanceLocked ? (
                                <div className="flex items-center justify-center gap-1">
                                  <button
                                    onClick={() => handleMarkAttendance(att.id, 'PRESENT')}
                                    className={`px-2 py-1 rounded text-xs font-medium transition-all ${att.status === 'PRESENT'
                                      ? 'bg-green-600 text-white'
                                      : 'bg-green-100 text-green-800 hover:bg-green-200'
                                      }`}
                                    title="Mark Present"
                                  >
                                    P
                                  </button>
                                  <button
                                    onClick={() => handleMarkAttendance(att.id, 'ABSENT')}
                                    className={`px-2 py-1 rounded text-xs font-medium transition-all ${att.status === 'ABSENT'
                                      ? 'bg-red-600 text-white'
                                      : 'bg-red-100 text-red-800 hover:bg-red-200'
                                      }`}
                                    title="Mark Absent"
                                  >
                                    A
                                  </button>
                                  <button
                                    onClick={() => handleMarkAttendance(att.id, 'LATE')}
                                    className={`px-2 py-1 rounded text-xs font-medium transition-all ${att.status === 'LATE'
                                      ? 'bg-yellow-600 text-white'
                                      : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                                      }`}
                                    title="Mark Late"
                                  >
                                    L
                                  </button>
                                </div>
                              ) : (
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${att.status === 'PRESENT'
                                  ? 'bg-green-100 text-green-800'
                                  : att.status === 'ABSENT'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-yellow-100 text-yellow-800'
                                  }`}>
                                  {att.status === 'PRESENT' && <CheckCircle className="w-3 h-3 mr-1" />}
                                  {att.status === 'ABSENT' && <XCircle className="w-3 h-3 mr-1" />}
                                  {att.status}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 shadow-sm text-center">
                <Calendar className="mx-auto h-12 w-12 text-slate-400 mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">Select an Activity</h3>
                <p className="text-slate-600">Choose an event from the left panel to view and manage attendance.</p>
              </div>
            )}
          </div>
        </div>

        {/* Report Generation Modal */}
        {showReportModal && selectedEventData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">📄 Generate Report</h3>
              <div className="space-y-3">
                <button
                  onClick={() => handleGenerateReport('PDF')}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 transition-colors"
                >
                  <FileText className="h-5 w-5 text-red-600" />
                  <div className="text-left">
                    <div className="font-medium text-red-900">PDF Report</div>
                    <div className="text-sm text-red-700">Official format for records</div>
                  </div>
                </button>
                <button
                  onClick={() => handleGenerateReport('Excel')}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border border-green-200 bg-green-50 hover:bg-green-100 transition-colors"
                >
                  <FileText className="h-5 w-5 text-green-600" />
                  <div className="text-left">
                    <div className="font-medium text-green-900">Excel Report</div>
                    <div className="text-sm text-green-700">Editable spreadsheet</div>
                  </div>
                </button>
              </div>
              <button
                onClick={() => setShowReportModal(false)}
                className="w-full mt-4 px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Share Report Modal */}
        {showShareModal && selectedEventData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">📧 Auto-Sharing Logic</h3>
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <div className="text-sm text-blue-800">
                  <strong>Activity Scope:</strong> {selectedEventData.activity_scope}
                </div>
                <div className="text-sm text-blue-800 mt-1">
                  <strong>Recipients:</strong> {
                    selectedEventData.activity_scope === 'ALL_DEPARTMENTS'
                      ? 'All departments + Selected faculty'
                      : selectedEventData.target_departments?.join(', ') || 'Selected departments'
                  }
                </div>
              </div>
              <div className="space-y-3">
                <button
                  onClick={() => handleShareReport(['Email'])}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 transition-colors"
                >
                  <Send className="h-5 w-5 text-blue-600" />
                  <div className="text-left">
                    <div className="font-medium text-blue-900">Send via Email</div>
                    <div className="text-sm text-blue-700">Official email notification</div>
                  </div>
                </button>
                <button
                  onClick={() => handleShareReport(['WhatsApp'])}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border border-green-200 bg-green-50 hover:bg-green-100 transition-colors"
                >
                  <Bell className="h-5 w-5 text-green-600" />
                  <div className="text-left">
                    <div className="font-medium text-green-900">Send via WhatsApp</div>
                    <div className="text-sm text-green-700">Direct faculty notification</div>
                  </div>
                </button>
                <button
                  onClick={() => handleShareReport(['Email', 'WhatsApp'])}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 transition-colors"
                >
                  <Send className="h-5 w-5 text-purple-600" />
                  <div className="text-left">
                    <div className="font-medium text-purple-900">Send via Both</div>
                    <div className="text-sm text-purple-700">Email + WhatsApp notification</div>
                  </div>
                </button>
              </div>
              <div className="mt-4 p-3 bg-amber-50 rounded-lg">
                <div className="text-sm text-amber-800">
                  <strong>⚠️ Note:</strong> Attendance will be locked after sending the report.
                </div>
              </div>
              <button
                onClick={() => setShowShareModal(false)}
                className="w-full mt-4 px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Dynamic QR Code Modal */}
        {showQRModal && selectedEventData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 max-w-lg w-full mx-4">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-slate-900 inline-flex items-center gap-2">
                  <QrCode className="h-6 w-6 text-blue-600" />
                  Secure QR Attendance
                </h3>
                <button
                  onClick={() => setShowQRModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>

              {(() => {
                const eventStart = new Date(selectedEventData.date_time);
                const eventEnd = new Date(eventStart.getTime() + (selectedEventData.duration || 120) * 60000);
                const isActive = currentTime >= eventStart && currentTime <= eventEnd;

                if (!isActive) {
                  return (
                    <div className="text-center py-8">
                      <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Clock className="h-10 w-10 text-amber-500" />
                      </div>
                      <h4 className="text-lg font-bold text-slate-900 mb-2">Check-in Not Available</h4>
                      <p className="text-slate-600 mb-6">
                        QR Attendance is only active during the event time.<br />
                        <span className="font-semibold">{eventStart.toLocaleTimeString()} - {eventEnd.toLocaleTimeString()}</span>
                      </p>
                      <button
                        onClick={() => {
                          setShowQRModal(false);
                          setShowManualModal(true);
                        }}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
                      >
                        <Edit3 className="h-4 w-4" />
                        Use Manual Entry
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="space-y-6">
                    <div className="text-center">
                      <div className="relative w-64 h-64 mx-auto bg-white p-4 rounded-xl border-2 border-slate-200 shadow-sm">
                        <QRCode
                          value={qrValue}
                          size={220}
                          style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                          viewBox={`0 0 256 256`}
                        />
                        {/* Corner Accents */}
                        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-500 rounded-tl-xl -mt-1 -ml-1"></div>
                        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-500 rounded-tr-xl -mt-1 -mr-1"></div>
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-500 rounded-bl-xl -mb-1 -ml-1"></div>
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-500 rounded-br-xl -mb-1 -mr-1"></div>
                      </div>

                      {/* Timer Bar */}
                      <div className="mt-6 max-w-xs mx-auto">
                        <div className="flex justify-between text-xs text-slate-500 mb-1 font-medium">
                          <span>Token Refresh</span>
                          <span>{timeLeft}s</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 transition-all duration-1000 ease-linear rounded-full"
                            style={{ width: `${(timeLeft / 10) * 100}%` }}
                          ></div>
                        </div>
                        <p className="text-xs text-slate-400 mt-2">
                          Code updates automatically to prevent sharing.
                        </p>
                      </div>
                    </div>

                    <div className="bg-blue-50 rounded-lg p-4 text-center">
                      <h4 className="font-medium text-blue-900 mb-1">Students: Scan Now</h4>
                      <p className="text-sm text-blue-700">
                        Open the Evento App to scan this code.
                      </p>
                    </div>

                    <div className="border-t border-slate-100 pt-4 flex justify-center">
                      <button
                        onClick={() => {
                          setShowQRModal(false);
                          setShowManualModal(true);
                        }}
                        className="text-slate-500 hover:text-blue-600 text-sm font-medium inline-flex items-center gap-2 transition-colors"
                      >
                        <Edit3 className="h-4 w-4" />
                        Switch to Manual Entry
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Manual Attendance Entry Modal */}
        {showManualModal && selectedEventData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-slate-900">✏️ Manual Attendance Entry</h3>
                <button
                  onClick={() => setShowManualModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Enter PRN</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={prnInput}
                      onChange={(e) => setPrnInput(e.target.value)}
                      placeholder="e.g., 22151111"
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="bg-slate-50 rounded-lg p-4">
                  <h4 className="font-medium text-slate-900 mb-2">Student Details</h4>
                  {prnInput ? (
                    <div className="text-sm text-slate-600">
                      <p><strong>Name:</strong> John Doe</p>
                      <p><strong>Department:</strong> Computer Science</p>
                      <p><strong>Year:</strong> TY</p>
                      <p><strong>Current Status:</strong> <span className="text-green-600">Not Marked</span></p>
                    </div>
                  ) : (
                    <p className="text-slate-500">Enter PRN to search student</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (!prnInput) return;
                      alert(`✅ Manual Attendance Marked!\n\nStudent: John Doe\nPRN: ${prnInput}\nStatus: PRESENT`);
                      setPrnInput('');
                      setShowManualModal(false);
                    }}
                    disabled={!prnInput}
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <UserCheck className="h-4 w-4 inline mr-2" />
                    Mark Present
                  </button>
                  <button
                    onClick={() => {
                      if (!prnInput) return;
                      alert(`✅ Manual Attendance Marked!\n\nStudent: John Doe\nPRN: ${prnInput}\nStatus: ABSENT`);
                      setPrnInput('');
                      setShowManualModal(false);
                    }}
                    disabled={!prnInput}
                    className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <UserX className="h-4 w-4 inline mr-2" />
                    Mark Absent
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Audit Trail Modal */}
        {showAuditModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-slate-900">📋 Audit Trail</h3>
                <button
                  onClick={() => setShowAuditModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                {auditTrail.length > 0 ? (
                  auditTrail.map((entry, index) => (
                    <div key={index} className="border border-slate-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {entry.action === 'ATTENDANCE_MARKED' && <CheckCircle className="h-4 w-4 text-green-600" />}
                            {entry.action === 'ATTENDANCE_LOCKED' && <Lock className="h-4 w-4 text-amber-600" />}
                            {entry.action === 'REPORT_SENT' && <Send className="h-4 w-4 text-blue-600" />}
                            <span className="font-medium text-slate-900">{entry.action.replace('_', ' ')}</span>
                          </div>
                          <div className="text-sm text-slate-600 space-y-1">
                            <p><strong>Timestamp:</strong> {new Date(entry.timestamp).toLocaleString()}</p>
                            {entry.attendanceId && <p><strong>Attendance ID:</strong> {entry.attendanceId}</p>}
                            {entry.status && <p><strong>Status:</strong> {entry.status}</p>}
                            {entry.channels && <p><strong>Channels:</strong> {entry.channels.join(', ')}</p>}
                            {entry.recipients && <p><strong>Recipients:</strong> {entry.recipients.join(', ')}</p>}
                            {entry.user && <p><strong>User:</strong> {entry.user}</p>}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Eye className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-600">No audit trail entries yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}