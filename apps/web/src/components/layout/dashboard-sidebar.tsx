'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRole } from '@/components/dashboard/role-context';
import {
  Wrench,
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
} from 'lucide-react';

interface SidebarProps {
  collapsed?: boolean;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function DashboardSidebar({
  collapsed = false,
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const { role, roleTitle } = useRole();

  const navigationItems = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/bookings', label: 'Bookings', icon: CalendarCheck },
    { href: '/dashboard/customers', label: 'Customers', icon: Users },
    { href: '/dashboard/vehicles', label: 'Vehicles', icon: Car },
    { href: '/dashboard/job-cards', label: 'Job Cards', icon: ClipboardList },
    { href: '/dashboard/inventory', label: 'Inventory', icon: PackageCheck },
    { href: '/dashboard/invoices', label: 'Invoices & Estimates', icon: Receipt },
    { href: '/dashboard/payments', label: 'Payments', icon: CreditCard },
    { href: '/dashboard/expenses', label: 'Expenses', icon: TrendingDown },
    { href: '/dashboard/reports', label: 'Reports', icon: BarChart3 },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0C122A] text-slate-300 border-r border-slate-800">
      {/* Brand Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800 h-16">
        <Link href="/dashboard" className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-[#1B2A4A] flex items-center justify-center text-[#E8701A] shrink-0 border border-slate-700">
            <Wrench className="w-5 h-5" />
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="text-sm font-black text-white tracking-tight leading-tight">
                SHREE RAM <span className="text-[#E8701A]">MOTORS</span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium">Workshop Management</span>
            </div>
          )}
        </Link>
      </div>

      {/* Role Indicator Banner */}
      {!collapsed && (
        <div className="p-3 mx-3 my-2 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between">
          <div className="truncate">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              Active Role
            </span>
            <span className="text-xs font-bold text-white truncate block">{roleTitle}</span>
          </div>
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
              role === 'OWNER'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
            }`}
          >
            {role}
          </span>
        </div>
      )}

      {/* Nav items list */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navigationItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium cursor-pointer active:scale-[0.98] transition-all ${
                isActive
                  ? 'bg-[#1B2A4A] text-white font-bold border-l-4 border-[#E8701A]'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#E8701A]' : 'text-slate-400'}`}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions & Switch to Public Site */}
      <div className="p-3 border-t border-slate-800 space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <ExternalLink className="w-4 h-4 text-[#E8701A] shrink-0" />
          {!collapsed && <span className="truncate">View Public Website</span>}
        </Link>

        <Link
          href="/dashboard/login"
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span className="truncate">Sign Out</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 h-screen sticky top-0 ${
          collapsed ? 'w-18' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative w-64 max-w-[80vw] h-full z-10 animate-fade-in">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
