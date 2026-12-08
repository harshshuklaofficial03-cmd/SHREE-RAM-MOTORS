'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRole } from '@/components/dashboard/role-context';
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  Car,
  ClipboardList,
  PackageCheck,
  Receipt,
  CreditCard,
  TrendingDown,
  BarChart3,
  ExternalLink,
  LogOut,
  X,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const NAV_GROUPS = [
  {
    label: 'Operations',
    items: [
      { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
      { href: '/dashboard/bookings', label: 'Bookings', icon: CalendarCheck },
      { href: '/dashboard/job-cards', label: 'Job Cards', icon: ClipboardList },
      { href: '/dashboard/customers', label: 'Customers', icon: Users },
      { href: '/dashboard/vehicles', label: 'Vehicles', icon: Car },
      { href: '/dashboard/inventory', label: 'Inventory', icon: PackageCheck },
    ],
  },
  {
    label: 'Billing & Finance',
    items: [
      { href: '/dashboard/invoices', label: 'Invoices', icon: Receipt },
      { href: '/dashboard/payments', label: 'Payments', icon: CreditCard },
      { href: '/dashboard/expenses', label: 'Expenses', icon: TrendingDown },
      { href: '/dashboard/reports', label: 'Reports', icon: BarChart3 },
    ],
  },
] as const;

export function DashboardSidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { role, roleTitle } = useRole();

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore network error
    }
    onCloseMobile?.();
    router.push('/dashboard/login');
  };

  const sidebarBody = (
    <div className="flex flex-col h-full bg-[#0F172A] text-[#CBD5E1] border-r border-[#1E293B]">
      {/* Brand Row */}
      <div className="flex items-center justify-between px-4 h-14 border-b border-[#1E293B] shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded bg-[#1E293B] text-white font-heading font-extrabold text-[11px] flex items-center justify-center border-b-2 border-[#EA580C] shrink-0">
            SRM
          </span>
          <div className="min-w-0">
            <span className="font-heading text-sm font-extrabold text-white block truncate leading-tight">
              Shree Ram Motors
            </span>
            <span className="text-[10px] text-[#94A3B8] block truncate">Workshop Console</span>
          </div>
        </Link>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation sidebar"
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md text-[#94A3B8] hover:text-white hover:bg-[#1E293B] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Active Role Summary */}
      <div className="px-3 py-2.5 mx-3 mt-3 rounded-md bg-[#1E293B]/70 border border-[#334155]/60 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] uppercase tracking-wider text-[#94A3B8] block">
            Signed In Role
          </span>
          <span className="text-xs font-semibold text-white truncate block">{roleTitle}</span>
        </div>
        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#0F172A] text-[#FB923C] border border-[#334155] shrink-0">
          {role}
        </span>
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Dashboard navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      prefetch={true}
                      onClick={onCloseMobile}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-2.5 px-2.5 min-h-[38px] rounded-md text-xs font-medium transition-colors duration-150 ${
                        isActive
                          ? 'bg-[#1E293B] text-white font-semibold border-l-2 border-[#EA580C]'
                          : 'text-[#94A3B8] hover:text-white hover:bg-[#1E293B]/50'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#EA580C]' : 'text-[#64748B]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-[#1E293B] space-y-1 shrink-0">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 px-2.5 min-h-[38px] rounded-md text-xs text-[#94A3B8] hover:text-white hover:bg-[#1E293B]/50 transition-colors"
        >
          <ExternalLink className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
          <span className="truncate">Public Website</span>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-2.5 px-2.5 min-h-[38px] rounded-md text-xs text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-60 shrink-0 h-screen sticky top-0">{sidebarBody}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-64 max-w-[82vw] h-full z-10 animate-fade-in">
            {sidebarBody}
          </div>
        </div>
      )}
    </>
  );
}
