'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { CheckCircle, XCircle, Clock, RotateCcw, FileText, Mail } from 'lucide-react';
import { Club, ClubStatus, getClubStatusByEmail } from '../../../../../lib/api';
import { useSearchParams } from 'next/navigation';

function StatusPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ref = searchParams.get('ref') || '';
  const [club, setClub] = useState<Club | null>(null);
  const [status, setStatus] = useState<ClubStatus['status']>('PENDING');
  const [loading, setLoading] = useState(false);

  const loadStatus = async () => {
    if (!ref) return;
    setLoading(true);
    const data = await getClubStatusByEmail(ref);
    if (data) {
      // setClub(data); // data is ClubStatus, not Club. Omitting for now as we only need status.
      setStatus(data.status);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);

  const config = {
    PENDING: {
      icon: <Clock className="w-20 h-20 text-yellow-500" />,
      title: 'Application Under Review',
      msg: 'Your club registration is being reviewed by the admin team.',
      details: ['Usually takes 2-3 business days', 'You will receive an email notification', 'Check back for updates'],
      colorClass: 'yellow',
    },
    APPROVED: {
      icon: <CheckCircle className="w-20 h-20 text-green-500" />,
      title: 'Approved!',
      msg: 'Congratulations! Your club has been approved.',
      details: ['You can now create events', 'Access the full dashboard', 'Start managing registrations'],
      colorClass: 'green',
    },
    REJECTED: {
      icon: <XCircle className="w-20 h-20 text-red-500" />,
      title: 'Application Rejected',
      msg: 'Your application requires additional information.',
      details: ['Please review the rejection reason', 'Update your documents', 'Resubmit your application'],
      colorClass: 'red',
    },
  } as const;

  const currentConfig = config[status];

  const goLogin = () => {
    router.push('/club/login');
  };

  const goBackToRegister = () => {
    router.push('/club/register');
  };

  const color = currentConfig.colorClass;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
            <FileText className="h-8 w-8 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Registration Status</h1>
          <p className="text-gray-600">Track your club registration application</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 mb-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center mb-6">
              {currentConfig.icon}
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mb-3">{currentConfig.title}</h2>

            <p className="text-gray-600 mb-6 max-w-lg mx-auto">{currentConfig.msg}</p>

            <div className="mb-8">
              <div
                className={`inline-flex items-center px-4 py-2 rounded-full font-medium mb-4
                ${color === 'yellow' ? 'bg-yellow-50 text-yellow-700' : ''}
                ${color === 'green' ? 'bg-green-50 text-green-700' : ''}
                ${color === 'red' ? 'bg-red-50 text-red-700' : ''}`}
              >
                Club Email: <span className="font-mono ml-2">{ref || 'N/A'}</span>
              </div>

              <div className="space-y-3 max-w-md mx-auto">
                {currentConfig.details.map((detail, index) => (
                  <div key={index} className="flex items-center justify-center gap-2 text-sm text-gray-600">
                    <div
                      className={`w-1.5 h-1.5 rounded-full
                      ${color === 'yellow' ? 'bg-yellow-500' : ''}
                      ${color === 'green' ? 'bg-green-500' : ''}
                      ${color === 'red' ? 'bg-red-500' : ''}`}
                    ></div>
                    <span>{detail}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={loadStatus}
                disabled={loading}
                className={`px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 ${loading ? 'cursor-wait' : ''
                  }`}
              >
                {loading ? (
                  <>
                    <RotateCcw className="w-4 h-4 animate-spin" />
                    Checking...
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-4 h-4" />
                    Check Again
                  </>
                )}
              </button>

              {status === 'APPROVED' ? (
                <button
                  onClick={goLogin}
                  className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Go to Login
                </button>
              ) : status === 'REJECTED' ? (
                <button
                  onClick={goBackToRegister}
                  className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Resubmit Application
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="bg-blue-50 rounded-xl border border-blue-100 p-6">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Mail className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">What&apos;s Next?</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>You will receive email updates about your application status</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Approved clubs can log in and access the club dashboard</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>
                    For any queries, contact <span className="text-blue-600 font-medium">events@mit.edu</span>
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 text-sm text-gray-500">
            <Clock className="h-4 w-4" />
            <span>Expected processing time: 2–3 business days</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StatusPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
      <StatusPageContent />
    </Suspense>
  );
}


