'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { RoleProvider } from '@/components/dashboard/role-context';
import { DashboardSidebar } from '@/components/layout/dashboard-sidebar';
import { DashboardHeader } from '@/components/layout/dashboard-header';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const isLoginPage = pathname === '/dashboard/login';

  return (
    <RoleProvider>
      {isLoginPage ? (
        <div className="min-h-screen bg-[#F8F9FB] flex flex-col justify-center items-center">
          {children}
        </div>
      ) : (
        <div className="min-h-screen flex bg-[#F8F9FB]">
          <DashboardSidebar
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            <DashboardHeader onToggleMobileMenu={() => setMobileMenuOpen(true)} />
            <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
              {children}
            </main>
          </div>
        </div>
      )}
    </RoleProvider>
  );
}
