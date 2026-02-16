'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
    { label: 'Dashboard', path: '/club/dashboard' },
    { label: 'Events', path: '/club/events' },
    { label: 'Registrations', path: '/club/registrations' },
    { label: 'Attendance', path: '/club/attendance' },
    { label: 'Official Attendance', path: '/club/official-attendance' },
    { label: 'Certificates', path: '/club/certificates' },
    { label: 'Announcements', path: '/club/announcements' },
    { label: 'Analytics', path: '/club/analytics' },
    { label: 'Team', path: '/club/team' },
    { label: 'Settings', path: '/club/settings' },
    { label: 'Notifications', path: '/club/notifications' },
  ];

export default function ClubLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const hideSidebarPaths = ['/club/login', '/club/register', '/club/register/status'];
  const showSidebar = !hideSidebarPaths.includes(pathname);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      {showSidebar && (
        <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg">
          <div className="flex h-full flex-col">
            {/* Logo */}
            <div className="flex h-16 items-center border-b border-gray-200 px-6">
              <h1 className="text-xl font-bold text-gray-900">Club Manager</h1>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 px-4 py-4">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    pathname === item.path
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Logout */}
            <div className="border-t border-gray-200 p-4">
              <Link
                href="/club/login"
                className="block w-full rounded-md bg-red-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-red-700"
              >
                Logout
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className={showSidebar ? 'pl-64' : ''}>
        <main className="pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}
