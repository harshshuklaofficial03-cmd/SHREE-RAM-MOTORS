import * as React from 'react';
import Link from 'next/link';
import { WORKSHOP_CONFIG } from '@/lib/config';
import { Wrench, MapPin, Clock, ShieldCheck, ArrowUpRight, MessageCircle } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer className="bg-[#0C122A] text-slate-300 border-t border-slate-800">
      {/* Upper footer grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#1B2A4A] flex items-center justify-center text-white border border-slate-700">
                <Wrench className="w-5 h-5 text-[#E8701A]" />
              </div>
              <span className="text-lg font-black tracking-tight text-white">
                SHREE RAM <span className="text-[#E8701A]">MOTORS</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Precision multi-brand automotive care facility specializing in preventive servicing,
              advanced diagnostics, mechanical repairs, and OEM genuine replacement parts.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded border border-slate-800">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                GST Compliant Workshop
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Workshop Services
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link href="/services#periodic" className="hover:text-white transition-colors">
                  General Periodic Servicing
                </Link>
              </li>
              <li>
                <Link href="/services#diagnostics" className="hover:text-white transition-colors">
                  Computerized ECU Diagnostics
                </Link>
              </li>
              <li>
                <Link href="/services#brakes" className="hover:text-white transition-colors">
                  Brake Pad & Rotor Maintenance
                </Link>
              </li>
              <li>
                <Link href="/services#battery" className="hover:text-white transition-colors">
                  Battery Health & Electrical Systems
                </Link>
              </li>
              <li>
                <Link href="/services#repairs" className="hover:text-white transition-colors">
                  Clutch, Suspension & Engine Repairs
                </Link>
              </li>
              <li>
                <Link href="/services#ac" className="hover:text-white transition-colors">
                  Air Conditioning & Refrigerant Service
                </Link>
              </li>
              <li className="pt-2 border-t border-slate-800">
                <Link href="/gallery" className="text-[#E8701A] hover:text-orange-400 font-medium transition-colors flex items-center gap-1">
                  Workshop Photo Gallery
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Verified Workshop Details */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Workshop Location & Hours
            </h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E8701A] shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-bold block mb-0.5">
                    Verified Location (Phaphamau)
                  </span>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    {WORKSHOP_CONFIG.address}
                  </p>
                  <a
                    href={WORKSHOP_CONFIG.geo.mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-[#E8701A] hover:underline mt-1"
                  >
                    Get Google Maps Directions
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#E8701A] shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-bold block mb-0.5">
                    Verified Timings (Justdial Listing)
                  </span>
                  <p className="text-slate-300 text-[11px]">
                    {WORKSHOP_CONFIG.operatingHours.weekdays}
                  </p>
                  <p className="text-amber-400/90 text-[11px] mt-0.5">
                    {WORKSHOP_CONFIG.operatingHours.friday}
                  </p>
                </div>
              </div>

              <div className="pt-1">
                <span className="text-[10px] text-slate-500 block mb-0.5">
                  Registration / GSTIN
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {WORKSHOP_CONFIG.gstin}
                </span>
              </div>
            </div>
          </div>

          {/* Direct Contact & WhatsApp */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Direct Inquiries
            </h4>
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] block mb-0.5">Direct Helpline</span>
                <span className="text-slate-200 font-mono text-[11px]">
                  {WORKSHOP_CONFIG.phone}
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block mb-0.5">Support Email</span>
                <span className="text-slate-200 font-mono text-[11px]">
                  {WORKSHOP_CONFIG.email}
                </span>
              </div>

              <div className="pt-2">
                <a
                  href={`https://wa.me/${WORKSHOP_CONFIG.whatsappNumber}?text=Hi%20Shree%20Ram%20Motors,%20I%20would%20like%20to%20inquire%20about%20a%20car%20service.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-600/90 hover:bg-emerald-600 text-white font-medium text-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Inquiries
                </a>
              </div>

              <div className="pt-3 border-t border-slate-800">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 text-xs text-[#E8701A] hover:underline"
                >
                  Staff Management Portal Login
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800/80 bg-[#070B1F] py-4 px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>© {new Date().getFullYear()} Shree Ram Motors. All rights reserved.</p>
          <p className="text-[11px] text-slate-500">
            Note: Contact numbers, address, and compliance credentials will reflect verified
            workshop values upon deployment.
          </p>
        </div>
      </div>
    </footer>
  );
}
