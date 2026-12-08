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
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center">
          {children}
        </div>
      ) : (
        <div className="min-h-screen flex bg-[#F8FAFC] text-[#111827]">
          <DashboardSidebar
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />
          <div className="flex-1 flex flex-col min-w-0">
            <DashboardHeader onToggleMobileMenu={() => setMobileMenuOpen(true)} />
            <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
          </div>
        </div>
      )}
    </RoleProvider>
  );
}
