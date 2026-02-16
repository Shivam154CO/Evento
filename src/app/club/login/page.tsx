'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, LockKeyhole, Eye, EyeOff, Loader2 } from 'lucide-react';

export default function ClubLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);

  const sendOtp = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setStep('otp');
  };

  const verifyOtp = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    localStorage.setItem('club_token', 'fake-jwt');
    router.push('/club/dashboard');
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#1d4ed8_0,_#020617_45%,_#020617_100%)] px-4 py-10">
      <div className="mx-auto mb-10 max-w-md text-center text-slate-100">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium backdrop-blur">
          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Approved clubs only
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">
          Sign in to your <span className="text-emerald-400">club dashboard</span>
        </h1>
        <p className="mt-3 text-sm text-slate-300">
          Use your registered club email to receive a one‑time passcode.
        </p>
      </div>

      <div className="w-full max-w-md mx-auto bg-slate-950/70 border border-white/10 shadow-[0_18px_60px_rgba(15,23,42,0.7)] rounded-2xl p-8 backdrop-blur">
        <div className="text-center mb-6">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 ring-1 ring-emerald-400/40">
            <LockKeyhole className="h-7 w-7 text-emerald-300" />
          </div>
          <h2 className="text-xl font-semibold text-slate-50">Club login</h2>
          <p className="mt-1 text-xs text-slate-300">
            Secure OTP-based access for verified clubs.
          </p>
        </div>

        {step === 'email' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendOtp();
            }}
            className="space-y-4"
          >
            <label className="block text-xs font-medium text-slate-200 mb-1.5">Club email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@mit.edu"
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-white/10 bg-slate-900/60 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 focus:border-emerald-400/70"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-emerald-500 text-slate-950 font-semibold rounded-lg hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
              {loading ? 'Sending code...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              verifyOtp();
            }}
            className="space-y-4"
          >
            <label className="block text-xs font-medium text-slate-200 mb-1.5">Enter 6‑digit OTP</label>
            <div className="relative">
              <input
                type={showOtp ? 'text' : 'password'}
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full px-4 py-3 rounded-lg border border-white/10 bg-slate-900/60 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 focus:border-emerald-400/70 font-mono tracking-[0.3em] text-center"
              />
              <button
                type="button"
                onClick={() => setShowOtp((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                {showOtp ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">Didn&apos;t receive code?</span>
              <button
                type="button"
                onClick={() => setStep('email')}
                className="font-medium text-emerald-300 hover:text-emerald-200"
              >
                Resend to email
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full py-3 px-4 bg-emerald-500 text-slate-950 font-semibold rounded-lg hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
              {loading ? 'Verifying...' : 'Verify & enter dashboard'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-slate-300">
          Don&apos;t have an account?{' '}
          <button
            onClick={() => router.push('/club/register')}
            className="font-medium text-emerald-300 hover:text-emerald-200"
          >
            Register your club
          </button>
        </p>
      </div>
    </div>
  );
}


