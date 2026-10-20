'use client';

import * as React from 'react';
import { useRole } from '@/components/dashboard/role-context';
import { Menu, ChevronDown, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface DashboardHeaderProps {
  onToggleMobileMenu: () => void;
}

export function DashboardHeader({ onToggleMobileMenu }: DashboardHeaderProps) {
  const { role, setRole, roleTitle, userName } = useRole();
  const [roleDropdownOpen, setRoleDropdownOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      {/* Left: Mobile hamburger & Status */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileMenu}
          className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2">
          <Badge variant="orange" className="text-[11px] font-mono">
            Phase 1 UI Platform
          </Badge>
          <span className="text-xs text-slate-400 hidden md:inline">
            • Multi-brand workshop management
          </span>
        </div>
      </div>

      {/* Right: Role Switcher, Backend Notice, and Profile */}
      <div className="flex items-center gap-3">
        {/* Backend notice tag */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[11px]">
          <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>Interactive Demo Data</span>
        </div>

        {/* Role Switcher Pill */}
        <div className="relative">
          <button
            onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-[#E8701A]" />
            <span>Role:</span>
            <span className="text-[#1B2A4A] font-bold">{roleTitle}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {roleDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-slate-200 p-2 z-50 animate-fade-in text-xs space-y-1">
              <span className="px-2 py-1 text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                Switch Operational Role
              </span>
              <button
                onClick={() => {
                  setRole('OWNER');
                  setRoleDropdownOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg font-medium transition-colors ${
                  role === 'OWNER'
                    ? 'bg-amber-50 text-amber-900 font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                Owner / Admin
                <span className="block text-[10px] text-slate-400 font-normal">
                  Full financials, profit, audit & master controls
                </span>
              </button>
              <button
                onClick={() => {
                  setRole('SUPERVISOR');
                  setRoleDropdownOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg font-medium transition-colors ${
                  role === 'SUPERVISOR'
                    ? 'bg-blue-50 text-blue-900 font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                Manager / Supervisor
                <span className="block text-[10px] text-slate-400 font-normal">
                  Floor operations, bookings, bay & job cards
                </span>
              </button>
            </div>
          )}
        </div>

        {/* User Avatar */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-[#1B2A4A] text-white flex items-center justify-center font-bold text-xs">
            {role === 'OWNER' ? 'RS' : 'KV'}
          </div>
          <div className="hidden xl:block text-left">
            <span className="text-xs font-semibold text-slate-800 block leading-tight">
              {userName}
            </span>
            <span className="text-[10px] text-slate-400 block">{roleTitle}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
