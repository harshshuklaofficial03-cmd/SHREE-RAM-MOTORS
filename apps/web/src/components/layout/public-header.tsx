'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WORKSHOP_CONFIG } from '@/lib/config';
import { Menu, X, MapPin, Clock, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const NAV_LINKS = [
  { href: '/services', label: 'Services' },
  { href: '/track', label: 'Track Service' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const;

export function PublicHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#E2E8F0]">
      {/* Slim Utility Bar (Desktop) */}
      <div className="hidden lg:block bg-[#0F172A] text-[#CBD5E1] text-xs border-b border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-6 h-9 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6 truncate">
            <span className="inline-flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
              <span className="truncate">{WORKSHOP_CONFIG.addressShort}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Clock className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
              <span>{WORKSHOP_CONFIG.operatingHours.weekdays}</span>
            </span>
          </div>
          <div className="flex items-center gap-5 shrink-0">
            {WORKSHOP_CONFIG.hasVerifiedPhone && (
              <a
                href={`tel:${WORKSHOP_CONFIG.phone.replace(/\s+/g, '')}`}
                className="font-medium text-white hover:text-[#EA580C] transition-colors"
              >
                {WORKSHOP_CONFIG.phone}
              </a>
            )}
            <Link
              href="/dashboard/login"
              className="text-[#94A3B8] hover:text-white transition-colors font-medium"
            >
              Staff Login
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <Link
            href="/"
            prefetch={true}
            className="flex items-center gap-3 group shrink-0"
          >
            <span className="w-8 h-8 rounded bg-[#0F172A] text-white font-heading font-extrabold text-xs tracking-tight flex items-center justify-center border-b-2 border-[#EA580C]">
              SRM
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-heading text-base font-extrabold tracking-tight text-[#0F172A]">
                Shree Ram Motors
              </span>
              <span className="text-[11px] font-medium text-[#64748B] mt-0.5">
                Shantipuram · Prayagraj
              </span>
            </span>
          </Link>

          {/* Desktop Links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={true}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150 ${
                    isActive
                      ? 'text-[#0F172A] bg-[#F1F5F9] font-semibold'
                      : 'text-[#64748B] hover:text-[#111827] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Primary CTA */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <Button href="/book" variant="accent" size="sm" className="min-h-[40px] px-4 text-xs">
              Book a Service
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Button>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-2">
            <Button href="/book" variant="accent" size="sm" className="min-h-[40px] px-3 text-xs">
              Book
            </Button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-3 animate-fade-in"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={true}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center min-h-[44px] px-3 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F1F5F9] text-[#0F172A] font-semibold'
                      : 'text-[#111827] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-[#E2E8F0] flex flex-col gap-2">
            <Button href="/book" variant="accent" size="md" className="w-full justify-center">
              Book a Service
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
            <Button
              href="/dashboard/login"
              variant="outline"
              size="md"
              className="w-full justify-center"
            >
              Staff Login
            </Button>
          </div>

          <div className="pt-2 text-xs text-[#64748B] space-y-1">
            <p className="font-medium text-[#111827]">{WORKSHOP_CONFIG.addressShort}</p>
            <p>{WORKSHOP_CONFIG.operatingHours.weekdays}</p>
          </div>
        </div>
      )}
    </header>
  );
}
