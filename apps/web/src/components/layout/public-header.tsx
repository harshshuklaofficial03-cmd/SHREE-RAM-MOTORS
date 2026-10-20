'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WORKSHOP_CONFIG } from '@/lib/config';
import { Wrench, Phone, Menu, X, ArrowRight, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function PublicHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [isNavigating, setIsNavigating] = React.useState(false);

  // Close mobile drawer and clear navigation indicator whenever pathname changes
  React.useEffect(() => {
    setMobileMenuOpen(false);
    setIsNavigating(false);
  }, [pathname]);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/services', label: 'Services' },
    { href: '/about', label: 'About Us' },
    { href: '/gallery', label: 'Gallery' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 relative">
      {/* Navigation Progress Indicator on first click */}
      {isNavigating && (
        <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#E8701A] via-amber-400 to-[#E8701A] animate-pulse z-50 pointer-events-none" />
      )}

      {/* Top micro bar for configurable workshop contact info */}
      <div className="hidden md:block bg-[#0C122A] text-slate-300 text-xs py-1.5 px-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Phone className="w-3.5 h-3.5 text-[#E8701A]" />
              <span className="text-[11px] font-mono text-orange-300 bg-orange-950/60 px-1.5 py-0.5 rounded border border-orange-800/40">
                {WORKSHOP_CONFIG.phone}
              </span>
            </span>
            <span className="text-slate-400">
              Hours:{' '}
              <span className="text-slate-200 font-medium">
                {WORKSHOP_CONFIG.operatingHours.weekdays}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[11px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">
              Multi-Brand Car Workshop
            </span>
            <Link
              href="/dashboard"
              prefetch={true}
              onClick={() => setIsNavigating(true)}
              className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors text-xs font-medium cursor-pointer"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-[#E8701A]" />
              Manager / Owner Dashboard
            </Link>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          {/* Brand Logo */}
          <Link
            href="/"
            prefetch={true}
            onClick={(e) => {
              if (pathname === '/') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                setIsNavigating(true);
              }
            }}
            className="flex items-center gap-3 group cursor-pointer select-none active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 rounded-xl bg-[#1B2A4A] flex items-center justify-center text-white shadow-sm group-hover:bg-[#162240] transition-colors relative overflow-hidden">
              <div className="absolute top-0 right-0 w-2 h-2 bg-[#E8701A]" />
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black tracking-tight text-[#1B2A4A] group-hover:text-[#111A35] transition-colors leading-tight">
                SHREE RAM <span className="text-[#E8701A]">MOTORS</span>
              </span>
              <span className="text-[10px] tracking-widest uppercase font-semibold text-slate-400">
                Automotive Care
              </span>
            </div>
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={true}
                  onClick={(e) => {
                    if (pathname === '/' && link.href === '/') {
                      e.preventDefault();
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    } else if (pathname !== link.href) {
                      setIsNavigating(true);
                    }
                  }}
                  className={`text-sm font-semibold transition-all relative px-3.5 py-2 rounded-lg cursor-pointer select-none active:scale-95 ${
                    isActive
                      ? 'text-[#1B2A4A] bg-slate-100/80 font-bold'
                      : 'text-slate-600 hover:text-[#1B2A4A] hover:bg-slate-100/60'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-1 left-3.5 right-3.5 h-0.5 bg-[#E8701A] rounded-full pointer-events-none" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* CTA & Actions */}
          <div className="hidden md:flex items-center gap-3">
            <Button
              href="/book"
              variant="accent"
              size="md"
              onClick={() => {
                if (pathname !== '/book') setIsNavigating(true);
              }}
            >
              Book a Service
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          {/* Mobile hamburger button */}
          <div className="flex md:hidden items-center gap-2">
            <Button
              href="/book"
              variant="accent"
              size="sm"
              onClick={() => {
                if (pathname !== '/book') setIsNavigating(true);
              }}
            >
              Book Service
            </Button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-lg text-slate-700 hover:bg-slate-100 active:bg-slate-200 cursor-pointer transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 animate-fade-in shadow-lg">
          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">Workshop Phone:</span>{' '}
            <span className="font-mono text-orange-600">{WORKSHOP_CONFIG.phone}</span>
          </div>
          <nav className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                onClick={() => {
                  if (pathname === link.href) {
                    setMobileMenuOpen(false);
                  } else {
                    setIsNavigating(true);
                  }
                }}
                className={`px-4 py-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer select-none active:scale-[0.98] ${
                  pathname === link.href
                    ? 'bg-orange-50 text-[#E8701A] font-bold'
                    : 'text-slate-700 hover:bg-slate-100 active:bg-slate-200'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <Button
                href="/book"
                variant="accent"
                size="md"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (pathname !== '/book') setIsNavigating(true);
                }}
                className="w-full justify-center"
              >
                Book a Service
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
              <Link
                href="/dashboard"
                prefetch={true}
                onClick={() => {
                  if (pathname === '/dashboard') {
                    setMobileMenuOpen(false);
                  } else {
                    setIsNavigating(true);
                  }
                }}
                className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-semibold text-[#1B2A4A] bg-slate-100 hover:bg-slate-200 active:bg-slate-300 transition-colors cursor-pointer select-none"
              >
                <LayoutDashboard className="w-4 h-4 text-[#E8701A]" />
                Owner / Manager Dashboard
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
