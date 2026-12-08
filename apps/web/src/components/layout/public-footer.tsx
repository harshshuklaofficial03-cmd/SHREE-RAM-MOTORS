import * as React from 'react';
import Link from 'next/link';
import { WORKSHOP_CONFIG } from '@/lib/config';
import { MapPin, Clock, Mail, ArrowUpRight } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer className="bg-[#0F172A] text-[#CBD5E1] border-t border-[#1E293B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand Summary */}
          <div className="md:col-span-4 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded bg-[#1E293B] text-white font-heading font-extrabold text-xs tracking-tight flex items-center justify-center border-b-2 border-[#EA580C]">
                SRM
              </span>
              <span className="font-heading text-base font-extrabold tracking-tight text-white">
                Shree Ram Motors
              </span>
            </div>
            <p className="text-xs text-[#94A3B8] leading-relaxed max-w-sm">
              Multi-brand passenger car servicing, computerized ECU diagnostics, brake and
              suspension repair, and transparent digital job cards in Shantipuram, Prayagraj.
            </p>
            {WORKSHOP_CONFIG.hasVerifiedGstin && (
              <p className="text-[11px] font-mono text-[#94A3B8]">
                GSTIN: {WORKSHOP_CONFIG.gstin}
              </p>
            )}
          </div>

          {/* Navigation */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Workshop
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/services" className="text-[#94A3B8] hover:text-white transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/book" className="text-[#94A3B8] hover:text-white transition-colors">
                  Book a Service
                </Link>
              </li>
              <li>
                <Link href="/track" className="text-[#94A3B8] hover:text-white transition-colors">
                  Track Service
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="text-[#94A3B8] hover:text-white transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-[#94A3B8] hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-[#94A3B8] hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Location & Timings */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Location & Hours
            </h3>
            <div className="flex items-start gap-2.5 text-xs">
              <MapPin className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-[#CBD5E1] leading-relaxed">{WORKSHOP_CONFIG.address}</p>
                <a
                  href={WORKSHOP_CONFIG.geo.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#FB923C] hover:text-white transition-colors font-medium"
                >
                  Directions on Google Maps
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-xs">
              <Clock className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="text-[#CBD5E1]">{WORKSHOP_CONFIG.operatingHours.weekdays}</p>
                <p className="text-[#94A3B8]">{WORKSHOP_CONFIG.operatingHours.friday}</p>
              </div>
            </div>
          </div>

          {/* Direct Support */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Connect
            </h3>
            <div className="space-y-2 text-xs">
              {WORKSHOP_CONFIG.hasVerifiedPhone && (
                <a
                  href={`tel:${WORKSHOP_CONFIG.phone.replace(/\s+/g, '')}`}
                  className="block font-medium text-white hover:text-[#FB923C] transition-colors"
                >
                  {WORKSHOP_CONFIG.phone}
                </a>
              )}
              <a
                href={`mailto:${WORKSHOP_CONFIG.email}`}
                className="inline-flex items-center gap-1.5 text-[#CBD5E1] hover:text-white transition-colors break-all"
              >
                <Mail className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
                <span>{WORKSHOP_CONFIG.email}</span>
              </a>
              <div className="pt-2 border-t border-[#1E293B]">
                <Link
                  href="/dashboard/login"
                  className="text-[#94A3B8] hover:text-white transition-colors"
                >
                  Staff Portal
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-[#1E293B] bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] text-[#94A3B8]">
          <p>© {new Date().getFullYear()} Shree Ram Motors, Shantipuram, Prayagraj.</p>
          <p>Multi-brand automotive repair &amp; servicing.</p>
        </div>
      </div>
    </footer>
  );
}
