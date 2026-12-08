import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { WORKSHOP_CONFIG } from '@/lib/config';
import { PUBLIC_SERVICES } from '@/lib/mock-data';
import { GALLERY_ITEMS } from '@/lib/gallery-data';
import { formatPaise } from '@/lib/utils';
import { ArrowRight, MapPin, Clock, Navigation, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Online Bay Reservation',
    detail:
      'Choose your required service package, preferred date, and arrival slot online without upfront booking charges.',
  },
  {
    step: '02',
    title: 'Physical Intake & Digital Job Card',
    detail:
      'Our workshop supervisor records your odometer reading, inspects reported symptoms, and creates an itemized digital job card.',
  },
  {
    step: '03',
    title: 'Estimate Approval & Precision Work',
    detail:
      'Parts and labor costs are shared for approval before mechanical work proceeds using OEM-grade components.',
  },
  {
    step: '04',
    title: 'Quality Verification & GST Handover',
    detail:
      'Road-test checks and final inspection are completed prior to vehicle delivery with an itemized GST invoice.',
  },
] as const;

export default function HomePage() {
  const galleryStrip = GALLERY_ITEMS.slice(0, 3);

  return (
    <div className="flex flex-col">
      {/* ── EDITORIAL SPLIT HERO ───────────────────────────── */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Editorial Copy */}
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#EA580C]">
                Shantipuram, Phaphamau · Prayagraj
              </p>

              <h1 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0F172A] tracking-tight leading-[1.14]">
                Multi-brand automotive care built on transparent diagnostics.
              </h1>

              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed max-w-xl">
                Shree Ram Motors delivers periodic maintenance, OBD-II fault diagnostics, brake and
                suspension service, and itemized digital job cards on Prayagraj–Pratapgarh Road.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button href="/book" variant="accent" size="lg">
                  Book a Service
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
                <Button href="/track" variant="outline" size="lg">
                  <Search className="w-4 h-4" aria-hidden="true" />
                  Track Your Service
                </Button>
              </div>

              {/* Compact Operational Spec Row */}
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-5 border-t border-[#E2E8F0] text-xs">
                <div>
                  <dt className="text-[#64748B] font-medium">Operating Hours</dt>
                  <dd className="text-[#111827] font-semibold mt-0.5">10:00 AM – 06:30 PM</dd>
                </div>
                <div>
                  <dt className="text-[#64748B] font-medium">Weekly Schedule</dt>
                  <dd className="text-[#111827] font-semibold mt-0.5">Mon–Thu, Sat–Sun</dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="text-[#64748B] font-medium">Service Scope</dt>
                  <dd className="text-[#111827] font-semibold mt-0.5">Petrol, Diesel, CNG, Hybrid</dd>
                </div>
              </dl>
            </div>

            {/* Clean Architectural Workshop Visual */}
            <div className="lg:col-span-6">
              <figure className="rounded-lg overflow-hidden border border-[#E2E8F0] bg-[#0F172A]">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src="https://images.unsplash.com/photo-1613214149922-f1809c99b414?auto=format&fit=crop&w=1200&q=85"
                    alt="Technician servicing wheel hub and brake assembly at Shree Ram Motors"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="px-4 py-3 bg-[#0F172A] text-xs text-[#CBD5E1] flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-white">
                    Precision Mechanical, Brake &amp; Wheel Bay
                  </span>
                  <span className="text-[#94A3B8]">24, Phaphamau · Prayagraj</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* ── ASYMMETRIC SERVICE DIRECTORY ───────────────────── */}
      <section className="py-12 lg:py-16 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Left Intro Column */}
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#EA580C]">
                Service Catalog
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                Structured maintenance for every mechanical system.
              </h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                Each service follows manufacturer-aligned checkpoints, OEM-grade replacement parts,
                and transparent pre-approved pricing.
              </p>
              <div className="pt-1">
                <Button href="/services" variant="outline" size="md">
                  View Full Service Specifications
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Right Hairline-Divided Catalog List */}
            <div className="lg:col-span-8 bg-white rounded-lg border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
              {PUBLIC_SERVICES.map((service) => (
                <div
                  key={service.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors duration-150"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-base font-bold text-[#0F172A]">
                        {service.name}
                      </h3>
                      <span className="text-[11px] font-medium text-[#64748B] bg-[#F1F5F9] px-2 py-0.5 rounded">
                        {service.duration}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] leading-relaxed max-w-xl">
                      {service.tagline}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F1F5F9]">
                    <div className="sm:text-right">
                      <span className="text-[11px] text-[#64748B] block">Starting from</span>
                      <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                        {formatPaise(service.basePricePaise)}
                      </span>
                    </div>
                    <Button
                      href={`/book?service=${encodeURIComponent(service.id)}`}
                      variant="primary"
                      size="sm"
                    >
                      Book
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── WORKSHOP PROCESS & DIAGNOSTICS SPLIT ───────────── */}
      <section className="py-12 lg:py-16 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Photography + Bay Summary */}
            <div className="lg:col-span-5 space-y-4">
              <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden border border-[#E2E8F0] bg-[#0F172A]">
                <Image
                  src="https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=900&q=80"
                  alt="Computerized OBD-II engine diagnostic interface in workshop"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2 text-xs">
                <p className="font-semibold text-[#0F172A]">Supervisor-Led Quality Control</p>
                <p className="text-[#64748B] leading-relaxed">
                  Every intake is logged by our floor supervisor—tracking parts issued, diagnostic
                  readings, and customer estimate approvals before final release.
                </p>
              </div>
            </div>

            {/* Right Numbered Operational Sequence */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#EA580C]">
                  Workshop Workflow
                </p>
                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-1">
                  Four predictable stages from intake to handover.
                </h2>
              </div>

              <ol className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                {WORKFLOW_STEPS.map((item) => (
                  <li key={item.step} className="py-4 flex items-start gap-4">
                    <span className="font-mono text-xs font-bold text-[#EA580C] bg-orange-50 border border-orange-200 px-2 py-1 rounded shrink-0">
                      {item.step}
                    </span>
                    <div className="space-y-1">
                      <h3 className="font-heading text-sm font-bold text-[#0F172A]">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#64748B] leading-relaxed">{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button href="/track" variant="primary" size="md">
                  Track Existing Job Card
                </Button>
                <Link
                  href="/about"
                  className="text-xs font-semibold text-[#0F172A] hover:text-[#EA580C] transition-colors px-2 py-2"
                >
                  About our Shantipuram facility &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FACILITY GALLERY STRIP & LOCATION ──────────────── */}
      <section className="py-12 lg:py-16 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Compact 3-photo strip */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#EA580C]">
                  Workshop Bays
                </p>
                <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] tracking-tight mt-0.5">
                  Equipment &amp; Service Stations
                </h2>
              </div>
              <Link
                href="/gallery"
                className="text-xs font-semibold text-[#0F172A] hover:text-[#EA580C] transition-colors"
              >
                Open full gallery &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {galleryStrip.map((item) => (
                <Link
                  key={item.id}
                  href="/gallery"
                  className="group rounded-lg border border-[#E2E8F0] bg-white overflow-hidden transition-colors hover:border-[#CBD5E1]"
                >
                  <div className="relative aspect-[16/10] w-full bg-[#0F172A] overflow-hidden">
                    <Image
                      src={item.imageUrl}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-3.5">
                    <span className="text-[11px] font-medium text-[#EA580C]">
                      {item.categoryLabel}
                    </span>
                    <h3 className="font-heading text-sm font-bold text-[#0F172A] mt-0.5">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Location & Hours Strip */}
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#EA580C]">
                Visit Workshop
              </p>
              <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                Shree Ram Motors — Shantipuram, Prayagraj
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-xs">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-semibold text-[#111827] block">Address</span>
                    <span className="text-[#64748B] leading-relaxed">{WORKSHOP_CONFIG.address}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-semibold text-[#111827] block">Hours</span>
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
              <a
                href={WORKSHOP_CONFIG.geo.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold px-4 min-h-[42px] transition-colors w-full lg:w-auto"
              >
                <Navigation className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                Get Google Maps Directions
              </a>
              <Button
                href="/book"
                variant="accent"
                size="md"
                className="w-full lg:w-auto justify-center"
              >
                Schedule Service Appointment
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
