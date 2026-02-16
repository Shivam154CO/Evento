'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { registerClub } from '../../../../lib/api';
import { ClipboardList, Loader2 } from 'lucide-react';

export default function ClubRegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    club_name: '',
    department: '',
    email: '',
    phone: '',
    faculty_incharge: '',
    description: '',
    website: '',
    instagram: '',
    linkedin: '',
    password: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    calculateProgress();
  };

  const calculateProgress = () => {
    const fields = ['club_name', 'department', 'email', 'phone', 'faculty_incharge', 'description'];
    const filledFields = fields.filter(field => form[field as keyof typeof form].trim() !== '').length;
    setProgress((filledFields / fields.length) * 100);
  };

  const validateForm = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      setError('Please enter a valid email address.');
      return false;
    }

    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    if (!phoneRegex.test(form.phone)) {
      setError('Please enter a valid phone number.');
      return false;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return false;
    }

    return true;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) return;

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      const combinedDescription = form.department
        ? `${form.description}\n\nDepartment: ${form.department}`
        : form.description;

      const club = await registerClub({
        club_name: form.club_name,
        category: form.department,
        email: form.email,
        phone: form.phone,
        faculty_incharge: form.faculty_incharge,
        password_hash: form.password,
        description: combinedDescription,
        website: form.website || undefined,
        instagram: form.instagram || undefined,
        linkedin: form.linkedin || undefined,
        status: 'PENDING',
      });

      router.push(`/club/register/status?ref=${encodeURIComponent(club.email)}`);
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#1d4ed8_0,_#020617_45%,_#020617_100%)] px-4 py-10">
      <div className="mx-auto mb-10 max-w-3xl text-center text-slate-100">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium backdrop-blur">
          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Club Workspace
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          Register your <span className="text-emerald-400">club or committee</span>
        </h1>
        <p className="mt-3 text-sm text-slate-300 sm:text-base">
          One approval unlocks a full dashboard for publishing events, tracking registrations, attendance,
          and certificates.
        </p>
      </div>

      <div className="w-full max-w-3xl mx-auto bg-slate-950/70 border border-white/10 shadow-[0_18px_60px_rgba(15,23,42,0.7)] rounded-2xl p-8 backdrop-blur">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 ring-1 ring-emerald-400/40">
            <ClipboardList className="h-6 w-6 text-emerald-300" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-50">Club registration</h2>
            <p className="text-xs text-slate-300">
              Provide official details so the admin team can verify and approve your club.
            </p>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex justify-between text-xs text-slate-300 mb-2">
            <span>Form Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2">
            <div
              className="bg-emerald-400 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1.5">Club name</label>
              <input
                name="club_name"
                value={form.club_name}
                onChange={onChange}
                required
                className="w-full rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 focus:border-emerald-400/70"
                placeholder="Google Developer Students Club"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1.5">Department</label>
              <input
                name="department"
                value={form.department}
                onChange={onChange}
                required
                className="w-full rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 focus:border-emerald-400/70"
                placeholder="Computer Engineering"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1.5">Official email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={onChange}
                required
                className="w-full rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 focus:border-emerald-400/70"
                placeholder="club@mit.edu"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1.5">Primary contact number</label>
              <input
                name="phone"
                value={form.phone}
                onChange={onChange}
                required
                className="w-full rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 focus:border-emerald-400/70"
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-200 mb-1.5">Faculty in‑charge</label>
            <input
              name="faculty_incharge"
              value={form.faculty_incharge}
              onChange={onChange}
              required
              className="w-full rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 focus:border-emerald-400/70"
              placeholder="Prof. ABC XYZ"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-200 mb-1.5">Club description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={onChange}
              required
              rows={3}
              className="w-full rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 focus:border-emerald-400/70"
              placeholder="Brief description of your club's mission and activities..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1.5">Website (optional)</label>
              <input
                type="url"
                name="website"
                value={form.website}
                onChange={onChange}
                className="w-full rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 focus:border-emerald-400/70"
                placeholder="https://club-website.com"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1.5">Instagram (optional)</label>
              <input
                name="instagram"
                value={form.instagram}
                onChange={onChange}
                className="w-full rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 focus:border-emerald-400/70"
                placeholder="@club_handle"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1.5">LinkedIn (optional)</label>
              <input
                name="linkedin"
                value={form.linkedin}
                onChange={onChange}
                className="w-full rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 focus:border-emerald-400/70"
                placeholder="company/club-page"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1.5">Dashboard password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={onChange}
                required
                className="w-full rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 focus:border-emerald-400/70"
                placeholder="Min 6 characters"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1.5">Confirm password</label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={onChange}
                required
                className="w-full rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 focus:border-emerald-400/70"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-400 bg-red-950/50 border border-red-500/40 rounded-lg px-3 py-2">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/30 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {loading ? 'Submitting...' : 'Submit for Approval'}
          </button>

          <p className="mt-3 text-[11px] text-slate-300 text-center">
            After approval, you&apos;ll receive access to the full club dashboard (events, registrations, attendance,
            certificates).
          </p>
        </form>
      </div>
    </div>
  );
}


