import * as React from 'react';
import { WORKSHOP_CONFIG } from '@/lib/config';
import { ArrowRight, MapPin, Clock, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FACILITY_STANDARDS = [
  {
    code: '01',
    title: 'Hydraulic Lifting Bays',
    detail:
      'Dedicated bays engineered for hatchbacks, sedans, and SUVs to inspect underbody lines, suspension mounts, and exhaust systems safely.',
  },
  {
    code: '02',
    title: 'Computerized OBD-II Diagnostics',
    detail:
      'Multi-protocol diagnostic scanners interface directly with engine ECUs, ABS controllers, and sensor telemetry for accurate fault isolation.',
  },
  {
    code: '03',
    title: 'OEM & Approved OES Parts',
    detail:
      'Replacement filters, synthetic lubricants, brake pads, and clutch components are sourced from authorized brand distributor channels.',
  },
  {
    code: '04',
    title: 'Supervisor-Led Digital Job Cards',
    detail:
      'Our floor supervisor records intake odometer, logs repairs, and shares itemized estimates before mechanical work proceeds.',
  },
] as const;

export default function AboutPage() {
  return (
    <div className="flex flex-col">
      {/* Header */}
      <section className="bg-[#0F172A] text-white border-b border-[#1E293B] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#FB923C] mb-2">
            About Shree Ram Motors
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-white max-w-2xl">
            Structured multi-brand automotive service in Prayagraj.
          </h1>
          <p className="text-sm text-[#94A3B8] mt-2.5 max-w-2xl leading-relaxed">
            Built to bring clear diagnostic reporting, authentic spare parts, and transparent job
            card billing to car owners across Shantipuram, Phaphamau, and Prayagraj.
          </p>
        </div>
      </section>

      {/* Editorial Story & Principles */}
      <section className="py-12 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-heading text-2xl font-extrabold text-[#0F172A]">
              Engineering-first maintenance without guesswork
            </h2>
            <p className="text-sm text-[#64748B] leading-relaxed">
              Modern passenger vehicles combine mechanical assemblies with electronic control units,
              emissions sensors, and multi-stage braking systems. Servicing them reliably requires
              both seasoned mechanical judgment and structured diagnostic procedures.
            </p>
            <p className="text-sm text-[#64748B] leading-relaxed">
              Located on Prayagraj–Pratapgarh Road in Shantipuram, Phaphamau,{' '}
              <strong className="text-[#111827] font-semibold">Shree Ram Motors</strong> operates
              under direct supervisor oversight—documenting every inspection, estimate approval,
              parts issue, and final quality check inside a single digital workflow.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-6 space-y-4">
            <h3 className="font-heading text-base font-bold text-[#0F172A]">
              Core Operating Commitments
            </h3>
            <dl className="space-y-3 text-xs">
              <div className="pb-3 border-b border-[#E2E8F0]">
                <dt className="font-semibold text-[#111827]">Pre-Approved Estimates</dt>
                <dd className="text-[#64748B] mt-0.5 leading-relaxed">
                  Additional findings discovered during disassembly are shared for approval before
                  work is carried out.
                </dd>
              </div>
              <div className="pb-3 border-b border-[#E2E8F0]">
                <dt className="font-semibold text-[#111827]">Multi-Powertrain Coverage</dt>
                <dd className="text-[#64748B] mt-0.5 leading-relaxed">
                  Dedicated servicing support for Petrol, Diesel, CNG, and Hybrid passenger cars.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#111827]">Verified Service Records</dt>
                <dd className="text-[#64748B] mt-0.5 leading-relaxed">
                  Digital job cards and GST tax invoices maintain an accurate service history for
                  your vehicle.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Facility Standards List */}
      <section className="py-12 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#EA580C]">
              Workshop Infrastructure
            </p>
            <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] mt-1">
              Equipment &amp; Quality Standards
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FACILITY_STANDARDS.map((item) => (
              <div
                key={item.code}
                className="rounded-lg border border-[#E2E8F0] bg-white p-5 flex items-start gap-4"
              >
                <span className="font-mono text-xs font-bold text-[#EA580C] bg-orange-50 border border-orange-200 px-2 py-1 rounded shrink-0">
                  {item.code}
                </span>
                <div className="space-y-1">
                  <h3 className="font-heading text-base font-bold text-[#0F172A]">{item.title}</h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Workshop Profile */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-4">
              <h2 className="font-heading text-xl font-extrabold text-[#0F172A]">
                Visit Our Shantipuram Workshop
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-semibold text-[#111827] block">Address</span>
                    <span className="text-[#64748B] leading-relaxed">
                      {WORKSHOP_CONFIG.address}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-semibold text-[#111827] block">Service Hours</span>
                    <span className="text-[#64748B] block">
                      {WORKSHOP_CONFIG.operatingHours.weekdays}
                    </span>
                    <span className="text-[#64748B] block">
                      {WORKSHOP_CONFIG.operatingHours.friday}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-2.5 lg:items-end">
              <Button href="/book" variant="accent" size="md" className="w-full lg:w-auto justify-center">
                Book a Service
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
              <a
                href={WORKSHOP_CONFIG.geo.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#111827] text-xs font-semibold px-4 min-h-[42px] transition-colors w-full lg:w-auto"
              >
                <Navigation className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                Open in Google Maps
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
