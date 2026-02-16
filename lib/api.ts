import { supabase } from './supabase';

// Define Event interface
interface Event {
  id: string;
  club_id: string;
  title: string;
  description: string;
  event_type: 'CLUB' | 'SEMINAR' | 'WORKSHOP' | 'OFFICIAL';
  category: string;
  department?: string;
  mode: 'ONLINE' | 'OFFLINE' | 'HYBRID';
  venue: string;
  date_time: string;
  duration?: number; // Duration in minutes
  registration_deadline: string;
  limit: number;
  status: 'ACTIVE' | 'INACTIVE' | 'CLOSED' | 'CANCELLED' | 'COMPLETED';
  eligibility: string;
  contact_person: string;
  poster_url?: string;
  require_approval: boolean;
  enable_waitlist: boolean;
  auto_close: boolean;
  certificate_enabled: boolean;
  views?: number; // Add views for analytics
  created_at: string;

  // Official Attendance settings
  activity_scope: 'ALL_DEPARTMENTS' | 'SPECIFIC_DEPARTMENTS';
  target_departments: string[];
  attendance_requirement: 'NOT_REQUIRED' | 'INFORMAL' | 'OFFICIAL';
  send_to_department: boolean;
  send_to_faculty: boolean;
  department_email?: string;
  faculty_name?: string;
  faculty_email?: string;
  faculty_whatsapp?: string;
  attendance_locked: boolean;
}

// Define TeamMember interface
interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  prn: string;
  image?: string;
  phone?: string;
  department?: string;
  year?: string;
}

// Define Club interface
interface Club {
  id: string;
  club_name: string;
  description: string;
  category: string;
  email: string;
  phone: string;
  faculty_incharge: string;
  password_hash: string;
  website?: string;
  instagram?: string;
  linkedin?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

// Define Registration interface
interface Registration {
  id: string;
  event_id: string;
  prn: string;
  name: string;
  email: string;
  department: string;
  year: string;
  status: 'REGISTERED' | 'APPROVED' | 'REJECTED' | 'WAITLISTED';
  registered_at: string;
}

// Define Attendance interface
interface Attendance {
  id: string;
  event_id: string;
  prn: string;
  name: string;
  email: string;
  department: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE';
  timestamp: string;
}

// Define Announcement interface
interface Announcement {
  id: string;
  club_id: string;
  title: string;
  content: string;
  event_id: string | null;
  created_at: string;
  pinned: boolean;
}

// Define ClubStatus interface
interface ClubStatus {
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  message?: string;
}

// Define ActivityLog interface
interface ActivityLog {
  id: string;
  member_id: string;
  action: string;
  details: string;
  timestamp: string;
}

// Functions
export async function getCurrentClubId(): Promise<string | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from('users').select('club_id').eq('id', user.id).single();
  return data?.club_id || null;
}

export async function getClubById(id: string): Promise<Club | null> {
  const { data, error } = await supabase.from('clubs').select('*').eq('id', id).single();
  if (error) return null;
  return data;
}

export async function listEventsForClub(clubId: string): Promise<Event[]> {
  const { data, error } = await supabase.from('events').select('*').eq('club_id', clubId);
  if (error) return [];
  return data || [];
}

export async function listAllRegistrationsForClub(clubId: string): Promise<Registration[]> {
  const { data, error } = await supabase
    .from('registrations')
    .select('*')
    .in('event_id', (await supabase.from('events').select('id').eq('club_id', clubId)).data?.map(e => e.id) || []);
  if (error) return [];
  return data || [];
}

export async function listTeamMembers(clubId: string): Promise<TeamMember[]> {
  const { data, error } = await supabase.from('team_members').select('*').eq('club_id', clubId);
  if (error) return [];
  return data || [];
}



export async function closeEvent(eventId: string): Promise<Event> {
  const { data, error } = await supabase.from('events').update({ status: 'CLOSED' }).eq('id', eventId).select().single();
  if (error) throw error;
  return data;
}

export async function cancelEvent(eventId: string): Promise<Event> {
  const { data, error } = await supabase.from('events').update({ status: 'CANCELLED' }).eq('id', eventId).select().single();
  if (error) throw error;
  return data;
}

export async function duplicateEvent(eventId: string): Promise<Event> {
  const originalEvent = await getEventById(eventId);
  if (!originalEvent) throw new Error('Event not found');
  const duplicatedEvent = {
    ...originalEvent,
    title: `${originalEvent.title} (Copy)`,
    status: 'ACTIVE' as const,
  };
  delete (duplicatedEvent as any).id;
  const { data, error } = await supabase.from('events').insert(duplicatedEvent).select().single();
  if (error) throw error;
  return data;
}

export async function approveRegistration(registrationId: string): Promise<Registration> {
  const { data, error } = await supabase.from('registrations').update({ status: 'APPROVED' }).eq('id', registrationId).select().single();
  if (error) throw error;
  return data;
}

export async function rejectRegistration(registrationId: string): Promise<Registration> {
  const { data, error } = await supabase.from('registrations').update({ status: 'REJECTED' }).eq('id', registrationId).select().single();
  if (error) throw error;
  return data;
}

export async function promoteFromWaitlist(registrationId: string): Promise<Registration> {
  const { data, error } = await supabase.from('registrations').update({ status: 'APPROVED' }).eq('id', registrationId).select().single();
  if (error) throw error;
  return data;
}

export async function addRegistration(eventId: string, registration: Omit<Registration, 'id'>): Promise<Registration> {
  const { data, error } = await supabase.from('registrations').insert({ ...registration, event_id: eventId }).select().single();
  if (error) throw error;
  return data;
}

export async function listRegistrations(eventId: string): Promise<Registration[]> {
  const { data, error } = await supabase.from('registrations').select('*').eq('event_id', eventId);
  if (error) return [];
  return data || [];
}

export async function getEventById(eventId: string): Promise<Event | null> {
  const { data, error } = await supabase.from('events').select('*').eq('id', eventId).single();
  if (error) return null;
  return data;
}

export async function createEvent(event: Omit<Event, 'id'>): Promise<Event> {
  const { data, error } = await supabase.from('events').insert(event).select().single();
  if (error) throw error;
  return data;
}

export async function updateEvent(eventId: string, updates: Partial<Event>): Promise<Event> {
  const { data, error } = await supabase.from('events').update(updates).eq('id', eventId).select().single();
  if (error) throw error;
  return data;
}

export async function listAttendance(eventId: string): Promise<Attendance[]> {
  const { data, error } = await supabase.from('attendance').select('*').eq('event_id', eventId);
  if (error) return [];
  return data || [];
}

export async function markAttendance(attendanceId: string, status: Attendance['status']): Promise<Attendance> {
  const { data, error } = await supabase.from('attendance').update({ status }).eq('id', attendanceId).select().single();
  if (error) throw error;
  return data;
}

export async function markAttendanceByPrn(eventId: string, prn: string, status: Attendance['status']): Promise<Attendance> {
  // First get registration details to populate name, email, etc.
  const { data: reg, error: regError } = await supabase
    .from('registrations')
    .select('*')
    .eq('event_id', eventId)
    .eq('prn', prn)
    .single();

  if (regError || !reg) {
    // If not registered, maybe allow creating anyway with minimal info or throw?
    // For now, let's assume we can create with just PRN and status, and other fields empty or default.
    // Or better, throw error "Student not registered".
    console.warn('Student not registered for event, proceeding with minimal info');
  }

  const payload = {
    event_id: eventId,
    prn,
    status,
    timestamp: new Date().toISOString(),
    name: reg?.name || 'Unknown',
    email: reg?.email || '',
    department: reg?.department || '',
  };

  const { data, error } = await supabase
    .from('attendance')
    .upsert(payload, { onConflict: 'event_id,prn' })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function listAllAttendanceForClub(clubId: string): Promise<Attendance[]> {
  const eventIds = (await supabase.from('events').select('id').eq('club_id', clubId)).data?.map(e => e.id) || [];
  const { data, error } = await supabase.from('attendance').select('*').in('event_id', eventIds);
  if (error) return [];
  return data || [];
}

export async function listAnnouncements(clubId: string): Promise<Announcement[]> {
  const { data, error } = await supabase.from('announcements').select('*').eq('club_id', clubId);
  if (error) return [];
  return data || [];
}

export async function addAnnouncement(clubId: string, announcement: Omit<Announcement, 'id' | 'club_id' | 'created_at'>): Promise<Announcement> {
  const { data, error } = await supabase.from('announcements').insert({ ...announcement, club_id: clubId }).select().single();
  if (error) throw error;
  return data;
}

export async function deleteAnnouncement(announcementId: string): Promise<void> {
  const { error } = await supabase.from('announcements').delete().eq('id', announcementId);
  if (error) throw error;
}

export async function addTeamMember(clubId: string, member: Omit<TeamMember, 'id'>): Promise<TeamMember> {
  // Simulate sending email invitation
  console.log(`Sending invitation email to ${member.email} for role: ${member.role}`);

  const { data, error } = await supabase.from('team_members').insert({ ...member, club_id: clubId }).select().single();
  if (error) throw error;
  return data;
}

export async function removeTeamMember(memberId: string): Promise<void> {
  const { error } = await supabase.from('team_members').delete().eq('id', memberId);
  if (error) throw error;
}

export async function registerClub(club: Omit<Club, 'id'>): Promise<Club> {
  const { data, error } = await supabase.from('clubs').insert(club).select().single();
  if (error) throw error;
  return data;
}

export async function getClubStatusByEmail(email: string): Promise<ClubStatus> {
  const { data, error } = await supabase.from('clubs').select('status').eq('email', email).single();
  if (error) return { status: 'PENDING' };
  return { status: data?.status || 'PENDING' };
}

export async function updateClub(clubId: string, updates: Partial<Club>): Promise<Club> {
  const { data, error } = await supabase.from('clubs').update(updates).eq('id', clubId).select().single();
  if (error) throw error;
  return data;
}

export async function listActivityLogs(clubId: string): Promise<ActivityLog[]> {
  const { data, error } = await supabase.from('activity_logs').select('*').eq('club_id', clubId);
  if (error) return [];
  return data || [];
}

export async function addActivityLog(clubId: string, log: Omit<ActivityLog, 'id' | 'timestamp'>): Promise<ActivityLog> {
  const { data, error } = await supabase.from('activity_logs').insert({ ...log, club_id: clubId }).select().single();
  if (error) throw error;
  return data;
}

export function ensureDemoData(): string {
  return '00000000-0000-0000-0000-000000000000';
}

// Export types
export type { Event, TeamMember, Club, Registration, Attendance, Announcement, ClubStatus, ActivityLog };

export async function seedMockData(clubId: string): Promise<void> {
  const now = new Date();

  // 1. Live Event (Active QR)
  // Starts 30 mins ago, ends in 1.5 hours
  const liveStart = new Date(now.getTime() - 30 * 60000);
  await createEvent({
    club_id: clubId,
    title: "🔴 Live: Tech Talk 2026",
    description: "This event is currently live. The QR code should be ACTIVE.",
    event_type: "SEMINAR",
    category: "Technology",
    mode: "OFFLINE",
    venue: "Main Auditorium",
    date_time: liveStart.toISOString(),
    duration: 120,
    registration_deadline: liveStart.toISOString(),
    limit: 100,
    status: "ACTIVE",
    eligibility: "All",
    contact_person: "Admin",
    require_approval: false,
    enable_waitlist: false,
    auto_close: false,
    certificate_enabled: true,
    created_at: now.toISOString(),
    activity_scope: "ALL_DEPARTMENTS",
    target_departments: [],
    attendance_requirement: "OFFICIAL",
    send_to_department: false,
    send_to_faculty: false,
    attendance_locked: false
  });

  // 2. Past Event (Inactive QR)
  // Ended 2 hours ago
  const pastStart = new Date(now.getTime() - 5 * 60 * 60000);
  await createEvent({
    club_id: clubId,
    title: "⚫ Past: Morning Workshop",
    description: "This event ended earlier today. The QR code should be INACTIVE.",
    event_type: "WORKSHOP",
    category: "Workshop",
    mode: "OFFLINE",
    venue: "Lab 201",
    date_time: pastStart.toISOString(),
    duration: 120, // Ended 3 hours ago
    registration_deadline: pastStart.toISOString(),
    limit: 50,
    status: "COMPLETED",
    eligibility: "All",
    contact_person: "Admin",
    require_approval: false,
    enable_waitlist: false,
    auto_close: true,
    certificate_enabled: true,
    created_at: pastStart.toISOString(),
    activity_scope: "ALL_DEPARTMENTS",
    target_departments: [],
    attendance_requirement: "OFFICIAL",
    send_to_department: false,
    send_to_faculty: false,
    attendance_locked: true // Also locked
  });

  // 3. Future Event (Inactive QR)
  // Starts tomorrow
  const futureStart = new Date(now.getTime() + 24 * 60 * 60000);
  await createEvent({
    club_id: clubId,
    title: "🔵 Future: Hackathon Prep",
    description: "This event is tomorrow. The QR code should be INACTIVE.",
    event_type: "CLUB",
    category: "Coding",
    mode: "OFFLINE",
    venue: "Seminar Hall",
    date_time: futureStart.toISOString(),
    duration: 120,
    registration_deadline: futureStart.toISOString(),
    limit: 200,
    status: "ACTIVE",
    eligibility: "All",
    contact_person: "Admin",
    require_approval: false,
    enable_waitlist: false,
    auto_close: false,
    certificate_enabled: false,
    created_at: now.toISOString(),
    activity_scope: "ALL_DEPARTMENTS",
    target_departments: [],
    attendance_requirement: "OFFICIAL",
    send_to_department: false,
    send_to_faculty: false,
    attendance_locked: false
  });

  console.log("Mock data seeded successfully!");
}
