'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Event, getEventById, listAttendance, markAttendance, markAttendanceByPrn, Attendance } from '../../../../../../lib/api';

export default function EventAttendancePage() {
  const params = useParams<{ id: string }>();
  const eventId = params?.id;

  const [event, setEvent] = useState<Event | null>(null);
  const [rows, setRows] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [prnInput, setPrnInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [bulkAction, setBulkAction] = useState<'present' | 'absent' | null>(null);

  const filteredRows = rows.filter((r) =>
    r.prn.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const load = async () => {
      if (!eventId) return;
      const ev = await getEventById(eventId);
      setEvent(ev);
      const data = await listAttendance(eventId);
      setRows(data);
      setLoading(false);
    };
    load();
  }, [eventId]);

  useEffect(() => {
    if (typeof window === 'undefined' || !eventId) return;
    const channel = (window as any).BroadcastChannel ? new (window as any).BroadcastChannel('ce-realtime') : null;
    const onMessage = (ev: any) => {
      const data = ev?.data || ev;
      if (!data || !data.type) return;
      if (data.type === 'attendance_updated') {
        const rec: Attendance = data.payload;
        if (rec.event_id !== eventId) return;
        setRows((prev) => {
          const idx = prev.findIndex((r) => r.id === rec.id);
          if (idx === -1) return [...prev, rec];
          const copy = [...prev];
          copy[idx] = rec;
          return copy;
        });
      }
    };
    if (channel) channel.onmessage = onMessage;
    const storageHandler = (e: StorageEvent) => {
      if (e.key !== 'ce-realtime:last' || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        onMessage({ data: parsed });
      } catch { }
    };
    window.addEventListener('storage', storageHandler);
    return () => {
      try { if (channel) channel.close(); } catch { }
      window.removeEventListener('storage', storageHandler);
    };
  }, [eventId]);

  useEffect(() => {
    if (bulkAction && rows.length > 0) {
      const performBulkAction = async () => {
        setActioningId('bulk');
        try {
          const status = bulkAction === 'present' ? 'PRESENT' : 'ABSENT';
          const promises = rows.map((r) =>
            markAttendance(r.id, status)
          );
          await Promise.all(promises);
          // Refresh the data
          const data = await listAttendance(eventId!);
          setRows(data);
        } finally {
          setActioningId(null);
          setBulkAction(null);
        }
      };
      performBulkAction();
    }
  }, [bulkAction, rows, eventId]);

  const togglePresent = async (id: string, currentStatus: string) => {
    setActioningId(id);
    try {
      const newStatus = currentStatus === 'PRESENT' ? 'ABSENT' : 'PRESENT';
      const updated = await markAttendance(id, newStatus);
      setRows((rows) => {
        const idx = rows.findIndex((r) => r.id === updated.id);
        if (idx === -1) return [...rows, updated];
        const copy = [...rows];
        copy[idx] = updated;
        return copy;
      });
    } finally {
      setActioningId(null);
    }
  };

  const markManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventId || !prnInput.trim()) return;
    setActioningId('manual');
    try {
      const rec = await markAttendanceByPrn(eventId, prnInput.trim(), 'PRESENT');
      setRows((rows) => {
        const idx = rows.findIndex((r) => r.id === rec.id);
        if (idx === -1) return [...rows, rec];
        const copy = [...rows];
        copy[idx] = rec;
        return copy;
      });
      setPrnInput('');
    } catch (err) {
      console.error('Failed to mark manual attendance', err);
      alert('Failed to mark attendance. Ensure student is registered.');
    } finally {
      setActioningId(null);
    }
  };

  const handleExportCSV = () => {
    if (!rows.length || !event) return;
    const header = ['PRN', 'Status'];
    const rowsData = rows.map((r) => [
      r.prn,
      r.status,
    ]);
    const csv = [header, ...rowsData]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance-${event.title}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => window.print();

  if (!event && !loading) return <div className="text-center py-12">Event not found.</div>;

  const presentCount = rows.filter((r) => r.status === 'PRESENT').length;
  const absentCount = rows.filter((r) => r.status !== 'PRESENT').length;
  const attendancePercentage = rows.length > 0 ? Math.round((presentCount / rows.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {event && (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-900">{event.title}</h1>
                <p className="text-sm text-slate-500 mt-2">
                  {new Date(event.date_time).toLocaleDateString()} • {event.venue} • Track student attendance with QR codes or manual entry
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-50 border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100 shadow-sm transition-all"
                >
                  <span className="material-icons" style={{ fontSize: '18px' }}>download</span>
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-2 rounded-lg bg-gray-50 border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 shadow-sm transition-all"
                >
                  <span className="material-icons" style={{ fontSize: '18px' }}>print</span>
                  Print / PDF
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 shadow-sm">
                <p className="text-2xl font-bold text-sky-700">{rows.length}</p>
                <p className="text-xs text-sky-600 mt-1">Total Records</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
                <p className="text-2xl font-bold text-emerald-700">{presentCount}</p>
                <p className="text-xs text-emerald-600 mt-1">Present</p>
              </div>
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 shadow-sm">
                <p className="text-2xl font-bold text-red-700">{absentCount}</p>
                <p className="text-xs text-red-600 mt-1">Absent</p>
              </div>
              {rows.length > 0 && (
                <div className="rounded-xl border border-purple-200 bg-purple-50 p-4 shadow-sm sm:col-span-3 sm:col-start-2">
                  <p className="text-2xl font-bold text-purple-700">{attendancePercentage}%</p>
                  <p className="text-xs text-purple-600 mt-1">Attendance Rate</p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Manual Attendance Entry</h2>
              <p className="text-sm text-slate-500 mb-4">
                Use this when a student cannot scan a QR code or for backup verification. Enter their PRN to mark present.
              </p>
              <form onSubmit={markManual} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    required
                    type="text"
                    placeholder="Student PRN (e.g., ABC123)"
                    value={prnInput}
                    onChange={(e) => setPrnInput(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
                  />
                  <button
                    type="submit"
                    disabled={actioningId === 'manual'}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 text-white px-6 py-2 text-sm font-medium hover:bg-sky-700 shadow-md transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 sm:col-span-2"
                  >
                    <span className="material-icons" style={{ fontSize: '18px' }}>check_circle</span>
                    Mark Present
                  </button>
                </div>
              </form>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-900">Attendance List ({rows.length})</h2>
                <div className="flex gap-2 mt-2 sm:mt-0">
                  <input
                    type="text"
                    placeholder="Search by PRN..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
                  />
                  <button
                    onClick={() => setBulkAction('present')}
                    disabled={actioningId === 'bulk'}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100 shadow-sm transition-all disabled:opacity-50"
                  >
                    Mark All Present
                  </button>
                  <button
                    onClick={() => setBulkAction('absent')}
                    disabled={actioningId === 'bulk'}
                    className="inline-flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 shadow-sm transition-all disabled:opacity-50"
                  >
                    Mark All Absent
                  </button>
                </div>
              </div>
              {loading ? (
                <p className="text-sm text-slate-500 py-8 text-center">Loading...</p>
              ) : rows.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">No attendance records yet.</p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700">PRN</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
                        <th className="px-4 py-3 text-right font-semibold text-slate-700 no-print">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRows.map((r) => (
                        <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                          <td className="px-4 py-3 font-mono text-slate-900 font-medium">{r.prn}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${r.status === 'PRESENT'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-red-100 text-red-700'
                                }`}
                            >
                              {r.status === 'PRESENT' ? (
                                <>
                                  <span className="material-icons" style={{ fontSize: '14px' }}>check_circle</span>
                                  Present
                                </>
                              ) : (
                                <>
                                  <span className="material-icons" style={{ fontSize: '14px' }}>cancel</span>
                                  {r.status || 'Absent'}
                                </>
                              )}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right space-x-2 no-print">
                            <button
                              onClick={() => togglePresent(r.id, r.status)}
                              disabled={actioningId === r.id}
                              className={`inline-flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-lg transition-all disabled:opacity-50 ${r.status === 'PRESENT'
                                  ? 'bg-red-50 text-red-700 hover:bg-red-100'
                                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                }`}
                            >
                              {r.status === 'PRESENT' ? (
                                <>
                                  <span className="material-icons" style={{ fontSize: '14px' }}>cancel</span>
                                  Mark Absent
                                </>
                              ) : (
                                <>
                                  <span className="material-icons" style={{ fontSize: '14px' }}>check_circle</span>
                                  Mark Present
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}