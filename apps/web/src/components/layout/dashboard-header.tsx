'use client';

import * as React from 'react';
import { useRole } from '@/components/dashboard/role-context';
import { Menu, ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface DashboardHeaderProps {
  onToggleMobileMenu: () => void;
}

export function DashboardHeader({ onToggleMobileMenu }: DashboardHeaderProps) {
  const { role, setRole, roleTitle, userName } = useRole();
  const [roleDropdownOpen, setRoleDropdownOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-[#E2E8F0] bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="inline-flex h-10 w-10 items-center justify-center text-[#64748B] hover:text-[#111827] hover:bg-[#F1F5F9] rounded-md lg:hidden cursor-pointer"
          aria-label="Open navigation sidebar"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="hidden sm:flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-[#0F172A] truncate">
            Shantipuram Workshop Operations
          </span>
          <Badge variant="default" className="text-[10px]">
            Demo Workspace
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {/* Role Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setRoleDropdownOpen((prev) => !prev)}
            aria-expanded={roleDropdownOpen}
            className="flex items-center gap-2 px-3 min-h-[36px] rounded-md border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-xs font-medium text-[#111827] transition-colors cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-[#EA580C]" aria-hidden="true" />
            <span className="hidden sm:inline text-[#64748B]">View:</span>
            <span className="font-semibold text-[#0F172A]">{roleTitle}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
          </button>

          {roleDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-60 rounded-lg bg-white shadow-lg border border-[#E2E8F0] p-1.5 z-50 animate-fade-in text-xs space-y-1">
              <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                Operational View
              </p>
              <button
                type="button"
                onClick={() => {
                  setRole('OWNER');
                  setRoleDropdownOpen(false);
                }}
                className={`w-full text-left px-2.5 py-2 rounded-md transition-colors cursor-pointer ${
                  role === 'OWNER'
                    ? 'bg-[#F1F5F9] text-[#0F172A] font-semibold'
                    : 'text-[#111827] hover:bg-[#F8FAFC]'
                }`}
              >
                Owner / Admin
                <span className="block text-[11px] text-[#64748B] font-normal">
                  Financial summary, P&amp;L reports &amp; controls
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('SUPERVISOR');
                  setRoleDropdownOpen(false);
                }}
                className={`w-full text-left px-2.5 py-2 rounded-md transition-colors cursor-pointer ${
                  role === 'SUPERVISOR'
                    ? 'bg-[#F1F5F9] text-[#0F172A] font-semibold'
                    : 'text-[#111827] hover:bg-[#F8FAFC]'
                }`}
              >
                Supervisor / Manager
                <span className="block text-[11px] text-[#64748B] font-normal">
                  Bookings, job cards, parts &amp; bay floor
                </span>
              </button>
            </div>
          )}
        </div>

        {/* User Badge */}
        <div className="flex items-center gap-2 pl-3 border-l border-[#E2E8F0]">
          <span className="w-8 h-8 rounded-md bg-[#0F172A] text-white flex items-center justify-center font-bold text-xs">
            {role === 'OWNER' ? 'RS' : 'KV'}
          </span>
          <div className="hidden xl:block text-left leading-tight">
            <span className="text-xs font-semibold text-[#111827] block">{userName}</span>
            <span className="text-[11px] text-[#64748B] block">{roleTitle}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
