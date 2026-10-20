import * as React from 'react';
import { WORKSHOP_CONFIG } from '@/lib/config';
import {
  Wrench,
  Target,
  Users,
  Compass,
  ArrowRight,
  Sparkles,
  Building2,
  Cpu,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

export default function AboutPage() {
  return (
    <div className="flex flex-col">
      {/* ── HEADER BANNER ─────────────────────────────────── */}
      <section className="bg-gradient-to-r from-[#0C122A] via-[#162240] to-[#1B2A4A] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E8701A] block mb-2">
              About Shree Ram Motors
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
              Built on Precision, Transparency & Trust
            </h1>
            <p className="text-sm text-slate-300 mt-3 leading-relaxed">
              We founded Shree Ram Motors with a clear mission: to eliminate the ambiguity of
              traditional car maintenance through modern digital tracking, certified tooling, and
              authentic parts.
            </p>
          </div>
        </div>
      </section>

      {/* ── OUR STORY & MISSION ───────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-5">
              <Badge variant="orange" className="text-xs">
                Our Foundation
              </Badge>
              <h2 className="text-3xl font-black text-[#1B2A4A] tracking-tight">
                A Modern Workshop for Next-Generation Automobiles
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                As automotive engineering evolved with complex electronic control units, multi-stage
                turbochargers, and sophisticated braking systems, local car workshops needed to
                evolve too.
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                At <strong className="text-slate-900 font-semibold">Shree Ram Motors</strong>,
                located strategically on the Prayagraj - Pratapgarh Road in Shantipuram, Phaphamau, we
                combine experienced mechanical craftsmanship with standardized diagnostic
                procedures. Every car that enters our workshop is treated according to
                manufacturer-specified tolerances, ensuring your safety, performance, and vehicle
                longevity.
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                Serving passenger car owners across Phaphamau, Shantipuram, and Greater Prayagraj, our
                facility handles multi-brand vehicles with specialized equipment for engine diagnostics,
                brake maintenance, battery care, and mechanical repairs.
              </p>

              <div className="pt-2 grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-2 font-bold text-[#1B2A4A] text-sm mb-1">
                    <Target className="w-4 h-4 text-[#E8701A]" />
                    Mission
                  </div>
                  <p className="text-xs text-slate-500">
                    To deliver dealership-level precision with independent workshop honesty,
                    agility, and fair pricing.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-2 font-bold text-[#1B2A4A] text-sm mb-1">
                    <Compass className="w-4 h-4 text-[#E8701A]" />
                    Vision
                  </div>
                  <p className="text-xs text-slate-500">
                    To be the most reputable multi-brand automotive service hub, powered by
                    transparent digital records.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Card: Workshop Pillars */}
            <div className="bg-[#0C122A] text-white rounded-2xl p-8 border border-slate-800 shadow-xl space-y-6">
              <div className="flex items-center gap-2 text-xs font-bold text-[#E8701A] uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                The Shree Ram Motors Code
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-[#E8701A] shrink-0 mt-0.5">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">Authentic Replacement Parts</h4>
                    <p className="text-slate-400 mt-0.5">
                      We never compromise with gray-market components. All spares are sourced
                      through verified distributor networks.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-[#E8701A] shrink-0 mt-0.5">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">Pre-Approved Estimates</h4>
                    <p className="text-slate-400 mt-0.5">
                      No surprise line items. Any unexpected findings during disassembly are
                      communicated and authorized prior to replacement.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-[#E8701A] shrink-0 mt-0.5">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">
                      Dedicated Supervisor Quality Audits
                    </h4>
                    <p className="text-slate-400 mt-0.5">
                      Before handover, our workshop supervisor inspects torque values, fluid levels,
                      and conducts a road diagnostic check.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                <span>Multi-brand capability</span>
                <span className="text-emerald-400 font-semibold">
                  Petrol • Diesel • CNG • Hybrid
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── WORKSHOP INFRASTRUCTURE & FACILITY ────────────── */}
      <section className="py-16 bg-[#F8F9FB] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E8701A] block mb-2">
              Facility & Equipment
            </span>
            <h2 className="text-3xl font-black text-[#1B2A4A] tracking-tight">
              State-of-the-Art Workshop Facility
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Purpose-built service bays engineered for vehicle safety, technician ergonomics, and
              rapid turnaround.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 space-y-3 border-slate-200">
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-[#E8701A] flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-[#1B2A4A] text-sm">Hydraulic Service Bays</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Two-post and scissor lifts rated for passenger sedans, compact hatchbacks, and heavy
                7-seater SUVs.
              </p>
            </Card>

            <Card className="p-6 space-y-3 border-slate-200">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-[#1B2A4A] flex items-center justify-center">
                <Cpu className="w-5 h-5 text-blue-600" />
              </div>
              <h4 className="font-bold text-[#1B2A4A] text-sm">Computer Diagnostic Scanners</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Dealer-level multi-protocol scanners capable of deep ECU interrogation, code
                clearing, and sensor live logs.
              </p>
            </Card>

            <Card className="p-6 space-y-3 border-slate-200">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-[#1B2A4A] text-sm">Calibrated Torque Tools</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Every critical fastener, spark plug, and wheel lug nut is torqued strictly according
                to factory manual specifications.
              </p>
            </Card>

            <Card className="p-6 space-y-3 border-slate-200">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-[#1B2A4A] text-sm">Customer Lounge</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Clean, air-conditioned waiting room with Wi-Fi and visibility into the service bay
                while your vehicle is serviced.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* ── VERIFIED WORKSHOP REGISTRATION & LOCATION CARD ────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 bg-slate-50/70 text-center space-y-4">
            <span className="inline-block px-3 py-1 rounded-full text-[11px] font-semibold text-emerald-800 bg-emerald-100">
              Verified Workshop Profile & Location (Justdial Listing)
            </span>
            <h3 className="text-xl font-bold text-[#1B2A4A]">{WORKSHOP_CONFIG.name}</h3>
            <p className="text-xs text-slate-500 max-w-xl mx-auto">
              Operating at Shantipuram on Prayagraj - Pratapgarh Road. Verified listing ID:{' '}
              <span className="font-mono text-slate-700 font-semibold">{WORKSHOP_CONFIG.justdialListing.listingId}</span>.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left text-xs">
              <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 block font-semibold uppercase">
                  Verified Address
                </span>
                <span className="text-slate-800 text-[11px] font-medium leading-relaxed block mt-1">
                  {WORKSHOP_CONFIG.address}
                </span>
              </div>
              <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 block font-semibold uppercase">
                  Verified Timings
                </span>
                <span className="text-slate-800 text-[11px] font-medium leading-relaxed block mt-1">
                  {WORKSHOP_CONFIG.operatingHours.weekdays}
                </span>
                <span className="text-amber-700 text-[10px] block mt-0.5 font-medium">
                  {WORKSHOP_CONFIG.operatingHours.friday}
                </span>
              </div>
              <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 block font-semibold uppercase">
                  Direct Inquiries & Phone
                </span>
                <span className="font-mono text-slate-800 text-[11px] leading-relaxed block mt-1">
                  {WORKSHOP_CONFIG.phone}
                </span>
                <span className="text-slate-400 text-[10px] block mt-0.5">
                  Owner confirmation pending
                </span>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <Button href="/gallery" variant="outline">
                <Wrench className="w-4 h-4 mr-2 text-[#E8701A]" />
                Explore Workshop Gallery
              </Button>
              <Button href="/book" variant="accent">
                Book a Service Bay
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
