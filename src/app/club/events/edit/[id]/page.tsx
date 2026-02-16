'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { updateEvent, getEventById, ensureDemoData, getCurrentClubId } from '../../../../../../lib/api';
import { ArrowLeft, Zap, Calendar, MapPin, Users, Phone, BookOpen } from 'lucide-react';

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;
  const [clubId, setClubId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);

  const [form, setForm] = useState({
    title: '',
    description: '',
    event_type: 'CLUB' as 'CLUB' | 'SEMINAR' | 'WORKSHOP' | 'OFFICIAL',
    category: '',
    department: '',
    mode: 'OFFLINE' as 'ONLINE' | 'OFFLINE' | 'HYBRID',
    venue: '',
    date_time: '',
    registration_deadline: '',
    limit: 100,
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE' | 'CLOSED' | 'CANCELLED' | 'COMPLETED',
    eligibility: 'All students',
    contact_person: '',
    poster_url: '',
    require_approval: false,
    enable_waitlist: true,
    auto_close: true,
    certificate_enabled: true,
    // Official Attendance fields
    activity_scope: 'ALL_DEPARTMENTS' as 'ALL_DEPARTMENTS' | 'SPECIFIC_DEPARTMENTS',
    target_departments: [] as string[],
    attendance_requirement: 'NOT_REQUIRED' as 'NOT_REQUIRED' | 'INFORMAL' | 'OFFICIAL',
    send_to_department: false,
    send_to_faculty: false,
    department_email: '',
    faculty_name: '',
    faculty_email: '',
    faculty_whatsapp: '',
    attendance_locked: false,
  });

  useEffect(() => {
    const init = async () => {
      const id = await getCurrentClubId();
      if (id) {
        setClubId(id);
      } else {
        const demoId = ensureDemoData();
        setClubId(demoId);
      }

      try {
        const event = await getEventById(eventId);
        if (event) {
          setForm({
            title: event.title,
            description: event.description,
            event_type: event.event_type,
            category: event.category,
            department: event.department || '',
            mode: event.mode,
            venue: event.venue,
            date_time: event.date_time,
            registration_deadline: event.registration_deadline,
            limit: event.limit,
            status: event.status,
            eligibility: event.eligibility,
            contact_person: event.contact_person,
            poster_url: event.poster_url || '',
            require_approval: event.require_approval,
            enable_waitlist: event.enable_waitlist,
            auto_close: event.auto_close,
            certificate_enabled: event.certificate_enabled,
            activity_scope: event.activity_scope,
            target_departments: event.target_departments,
            attendance_requirement: event.attendance_requirement,
            send_to_department: event.send_to_department,
            send_to_faculty: event.send_to_faculty,
            department_email: event.department_email || '',
            faculty_name: event.faculty_name || '',
            faculty_email: event.faculty_email || '',
            faculty_whatsapp: event.faculty_whatsapp || '',
            attendance_locked: event.attendance_locked,
          });
        }
      } catch (err) {
        setError('Failed to load event data');
      } finally {
        setInitialLoading(false);
      }
    };
    init();
  }, [eventId]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = e.target;
    const { name, value, type } = target;
    const checked = (target as HTMLInputElement).checked;
    setForm((f) => ({
      ...f,
      [name]: type === 'checkbox' ? checked : name === 'limit' ? Number(value) : value,
    }));
  };

  const onDepartmentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { value } = e.target;
    setForm((f) => ({
      ...f,
      target_departments: value ? [value] : [],
    }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.title || !form.description || !form.event_type || !form.category || !form.department || !form.date_time || !form.registration_deadline) {
      setError('Please fill in all required fields');
      return;
    }
    try {
      setLoading(true);
      await updateEvent(eventId, form);
      router.push('/club/events');
    } catch (err: any) {
      setError(err.message ?? 'Failed to update event');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Loading event data...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center justify-center h-10 w-10 rounded-lg hover:bg-slate-100 transition-colors text-slate-600"
            title="Go back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Edit Event</h1>
            <p className="text-xs text-slate-500">Update event details</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
          <form onSubmit={onSubmit} className="space-y-0 divide-y divide-slate-200">
            {/* Basic Info Section */}
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100">
                  <Zap className="h-5 w-5 text-sky-600" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900">Event Information</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Event Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={onChange}
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900 placeholder:text-slate-400"
                    placeholder="e.g. Hackathon 2026"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Event Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="event_type"
                    value={form.event_type}
                    onChange={onChange}
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900"
                  >
                    <option value="">Select event type</option>
                    <option value="CLUB">Club Event</option>
                    <option value="SEMINAR">Department Seminar</option>
                    <option value="WORKSHOP">Workshop</option>
                    <option value="OFFICIAL">Official College Activity</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={onChange}
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900"
                  >
                    <option value="">Select a category</option>
                    <option value="Technical">Technical</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Seminar">Seminar</option>
                    <option value="Competition">Competition</option>
                    <option value="Social">Social</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Department <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="department"
                    value={form.department}
                    onChange={onChange}
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900"
                  >
                    <option value="">Select a department</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Civil">Civil</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Biomedical">Biomedical</option>
                    <option value="Chemical">Chemical</option>
                    <option value="All Departments">All Departments</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={onChange}
                  required
                  rows={4}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900 placeholder:text-slate-400 resize-none"
                  placeholder="Describe what this event is about, what attendees can expect, learning outcomes, etc."
                />
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Poster URL
                </label>
                <input
                  name="poster_url"
                  value={form.poster_url}
                  onChange={onChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900 placeholder:text-slate-400"
                  placeholder="https://example.com/poster.jpg"
                />
              </div>
            </div>

            {/* Event Details Section */}
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                  <Calendar className="h-5 w-5 text-emerald-600" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900">Event Details</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Event Mode <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="mode"
                    value={form.mode}
                    onChange={onChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900"
                  >
                    <option value="OFFLINE">Offline</option>
                    <option value="ONLINE">Online</option>
                    <option value="HYBRID">Hybrid</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    <MapPin className="inline h-4 w-4 mr-1" />
                    {form.mode === 'ONLINE' ? 'Meet Link / URL' : 'Venue'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="venue"
                    value={form.venue}
                    onChange={onChange}
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900 placeholder:text-slate-400"
                    placeholder={form.mode === 'ONLINE' ? 'https://meet.google.com/...' : 'Auditorium A, Campus'}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Event Date & Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="date_time"
                    value={form.date_time}
                    onChange={onChange}
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Registration Deadline <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="registration_deadline"
                    value={form.registration_deadline}
                    onChange={onChange}
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* Registration Section */}
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900">Registration Settings</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Seat Limit <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    name="limit"
                    value={form.limit}
                    onChange={onChange}
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    <BookOpen className="inline h-4 w-4 mr-1" />
                    Eligibility
                  </label>
                  <input
                    name="eligibility"
                    value={form.eligibility}
                    onChange={onChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900 placeholder:text-slate-400"
                    placeholder="e.g. All students, Second year onwards"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <Phone className="inline h-4 w-4 mr-1" />
                  Contact Details
                </label>
                <input
                  name="contact_person"
                  value={form.contact_person}
                  onChange={onChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900 placeholder:text-slate-400"
                  placeholder="e.g. contact@email.com or +91 9876543210"
                />
              </div>
            </div>

            {/* Official Attendance Section */}
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
                  <BookOpen className="h-5 w-5 text-purple-600" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900">Official Attendance Settings</h2>
              </div>

              {/* Activity Scope */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-3">
                  Activity Scope
                </label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="activity_scope"
                      value="ALL_DEPARTMENTS"
                      checked={form.activity_scope === 'ALL_DEPARTMENTS'}
                      onChange={onChange}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-300"
                    />
                    <span className="ml-2 text-sm text-slate-700">All Departments</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="activity_scope"
                      value="SPECIFIC_DEPARTMENTS"
                      checked={form.activity_scope === 'SPECIFIC_DEPARTMENTS'}
                      onChange={onChange}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-300"
                    />
                    <span className="ml-2 text-sm text-slate-700">Specific Department(s)</span>
                  </label>
                </div>
                {form.activity_scope === 'SPECIFIC_DEPARTMENTS' && (
                  <select
                    name="target_departments"
                    value={form.target_departments[0] || ''}
                    onChange={onDepartmentChange}
                    className="mt-3 w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition text-slate-900"
                  >
                    <option value="">Select Department</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Civil">Civil</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Biomedical">Biomedical</option>
                    <option value="Chemical">Chemical</option>
                  </select>
                )}
              </div>

              {/* Attendance Requirement */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-3">
                  Attendance Type
                </label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="attendance_requirement"
                      value="NOT_REQUIRED"
                      checked={form.attendance_requirement === 'NOT_REQUIRED'}
                      onChange={onChange}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-300"
                    />
                    <span className="ml-2 text-sm text-slate-700">Not Required</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="attendance_requirement"
                      value="INFORMAL"
                      checked={form.attendance_requirement === 'INFORMAL'}
                      onChange={onChange}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-300"
                    />
                    <span className="ml-2 text-sm text-slate-700">Informal (Club only)</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="attendance_requirement"
                      value="OFFICIAL"
                      checked={form.attendance_requirement === 'OFFICIAL'}
                      onChange={onChange}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-300"
                    />
                    <span className="ml-2 text-sm text-slate-700">Official (Department / Faculty)</span>
                  </label>
                </div>
              </div>

              {/* Reporting Configuration - Only show if Official is selected */}
              {form.attendance_requirement === 'OFFICIAL' && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-700 mb-3">
                    Send Attendance To:
                  </label>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="send_to_department"
                        checked={form.send_to_department}
                        onChange={onChange}
                        className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-300 rounded"
                      />
                      <span className="ml-2 text-sm text-slate-700">Department</span>
                    </label>
                    {form.send_to_department && (
                      <div className="ml-6">
                        <input
                          name="department_email"
                          value={form.department_email}
                          onChange={onChange}
                          placeholder="Department Official Email (HOD / Dept Office)"
                          className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition text-slate-900 placeholder:text-slate-400"
                        />
                      </div>
                    )}
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="send_to_faculty"
                        checked={form.send_to_faculty}
                        onChange={onChange}
                        className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-300 rounded"
                      />
                      <span className="ml-2 text-sm text-slate-700">Specific Faculty</span>
                    </label>
                    {form.send_to_faculty && (
                      <div className="ml-6 space-y-3">
                        <input
                          name="faculty_name"
                          value={form.faculty_name}
                          onChange={onChange}
                          placeholder="Faculty Name"
                          className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition text-slate-900 placeholder:text-slate-400"
                        />
                        <input
                          name="faculty_email"
                          value={form.faculty_email}
                          onChange={onChange}
                          placeholder="Faculty Email"
                          className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition text-slate-900 placeholder:text-slate-400"
                        />
                        <input
                          name="faculty_whatsapp"
                          value={form.faculty_whatsapp}
                          onChange={onChange}
                          placeholder="Faculty WhatsApp (optional)"
                          className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition text-slate-900 placeholder:text-slate-400"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="px-8 pt-6">
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                  <p className="text-sm text-red-700 font-medium">{error}</p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="px-8 py-6 bg-slate-50 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-6 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-white transition-all shadow-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-sky-600 to-sky-700 text-white text-sm font-semibold rounded-lg hover:from-sky-700 hover:to-sky-800 disabled:from-slate-400 disabled:to-slate-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
              >
                <Zap className="h-4 w-4" />
                {loading ? 'Updating...' : 'Update Event'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
