import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { WORKSHOP_CONFIG } from '@/lib/config';
import { PUBLIC_SERVICES } from '@/lib/mock-data';
import { GALLERY_ITEMS } from '@/lib/gallery-data';
import { formatPaise } from '@/lib/utils';
import {
  Wrench,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowRight,
  Sparkles,
  Cpu,
  Gauge,
  Sliders,
  ChevronRight,
  MapPin,
  PhoneCall,
  MessageCircle,
  Camera,
  Navigation,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

export default function HomePage() {
  const featuredServices = PUBLIC_SERVICES.slice(0, 4);
  const previewGallery = GALLERY_ITEMS.slice(0, 4);

  return (
    <div className="flex flex-col">
      {/* ── HERO SECTION ─────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0C122A] via-[#111A35] to-[#1B2A4A] text-white pt-16 pb-24 lg:pt-24 lg:pb-32">
        {/* Subtle background automotive graphic grid */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#CBD5E1_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#E8701A]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-[#576F9F]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Headline, Locality Badge and CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur text-xs font-medium text-orange-300">
                  <Sparkles className="w-3.5 h-3.5 text-[#E8701A]" />
                  <span>Multi-Brand Car Care & Precision Diagnostics</span>
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-xs font-medium text-emerald-300">
                  <MapPin className="w-3 h-3 text-emerald-400" />
                  <span>{WORKSHOP_CONFIG.addressShort}</span>
                </div>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white">
                Precision Automotive Care You Can <span className="text-[#E8701A]">Trust.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl font-normal leading-relaxed">
                Welcome to <strong className="text-white font-semibold">Shree Ram Motors</strong> in
                Shantipuram, Phaphamau. We combine dealer-grade computerized diagnostics, genuine OEM
                spare parts, and transparent itemized billing to deliver showroom-standard care for your
                vehicle.
              </p>

              {/* Primary Call-to-actions */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button href="/book" variant="accent" size="lg" className="text-base">
                  <Calendar className="w-5 h-5 mr-1" />
                  Book a Service Now
                </Button>
                <Button
                  href="/services"
                  variant="outline"
                  size="lg"
                  className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  Explore Service Catalog
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <Button
                  href="/gallery"
                  variant="outline"
                  size="lg"
                  className="border-white/20 bg-white/5 text-slate-200 hover:bg-white/15 hover:text-white"
                >
                  <Camera className="w-4 h-4 mr-2 text-[#E8701A]" />
                  Workshop Gallery
                </Button>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center text-[#E8701A]">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-white block">OEM Spares</span>
                    <span className="text-[11px] text-slate-400">Authentic parts only</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-white block">
                      Digital Job Cards
                    </span>
                    <span className="text-[11px] text-slate-400">Zero hidden surprises</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 col-span-2 sm:col-span-1">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Gauge className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-white block">
                      Trained Mechanics
                    </span>
                    <span className="text-[11px] text-slate-400">Multi-point check</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Showcase & Verified Operational Hub Card */}
            <div className="lg:col-span-5">
              <div className="glass-panel-dark rounded-2xl p-6 sm:p-7 text-white relative shadow-2xl border border-white/15">
                {/* Premium Hero Visual Banner */}
                <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden mb-5 border border-white/15 shadow-inner bg-slate-900">
                  <Image
                    src="https://images.unsplash.com/photo-1613214149922-f1809c99b414?auto=format&fit=crop&w=800&q=80"
                    alt="Shree Ram Motors multi-brand automotive workshop bay with hydraulic vehicle lift"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 500px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C122A]/90 via-transparent to-transparent opacity-80" />
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Hydraulic Service Bays
                    </span>
                    <span className="text-orange-300 font-mono text-[10px] bg-black/60 px-2 py-0.5 rounded border border-white/10">
                      Shantipuram Hub
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[#E8701A] font-bold">
                      Workshop Operational Hub
                    </span>
                    <h3 className="text-lg font-bold text-white">Shree Ram Motors</h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Open for Bookings
                  </span>
                </div>

                <div className="space-y-3.5 text-xs">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="flex items-center gap-2 font-medium">
                        <Clock className="w-4 h-4 text-[#E8701A]" />
                        Verified Working Hours
                      </span>
                      <span className="text-[11px] text-emerald-400 font-medium">Mon–Thu, Sat–Sun</span>
                    </div>
                    <p className="text-slate-200 text-xs pl-6 font-medium">
                      {WORKSHOP_CONFIG.operatingHours.weekdays}
                    </p>
                    <p className="text-amber-300/80 text-[11px] pl-6">
                      {WORKSHOP_CONFIG.operatingHours.friday}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="flex items-center gap-2 font-medium">
                        <MapPin className="w-4 h-4 text-[#E8701A]" />
                        Verified Address
                      </span>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30">
                        Phaphamau
                      </span>
                    </div>
                    <p className="text-slate-200 text-xs pl-6 leading-relaxed">
                      {WORKSHOP_CONFIG.address}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="flex items-center gap-2 font-medium">
                        <PhoneCall className="w-4 h-4 text-[#E8701A]" />
                        Workshop Phone
                      </span>
                      <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                        Confirmation Needed
                      </span>
                    </div>
                    <p className="text-orange-300 font-mono text-xs pl-6">
                      {WORKSHOP_CONFIG.phone}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-3">
                  <Button href="/book" variant="accent" className="flex-1 justify-center">
                    Reserve Service Bay
                  </Button>
                  <a
                    href={`https://wa.me/${WORKSHOP_CONFIG.whatsappNumber}?text=Hi%20Shree%20Ram%20Motors,%20I%20want%20to%20book%20a%20car%20service`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-600 text-white font-medium text-xs transition-colors shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── POPULAR SERVICES PREVIEW ─────────────────────── */}
      <section id="services" className="py-20 bg-[#F8F9FB] scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E8701A] mb-2">
                <Wrench className="w-4 h-4" />
                Comprehensive Workshop Services
              </div>
              <h2 className="text-3xl font-black text-[#1B2A4A] tracking-tight">
                Engineered for Every Vehicle
              </h2>
              <p className="text-sm text-slate-500 max-w-xl mt-1">
                From scheduled 40-point maintenance to advanced electrical & engine overhauls, our
                bays at Shantipuram are equipped with factory-grade tooling.
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <Button href="/services" variant="outline" size="sm">
                View All 6 Service Packages
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredServices.map((service) => (
              <Card
                key={service.id}
                className="group flex flex-col justify-between hover:shadow-xl transition-all hover:-translate-y-1 border-slate-200 overflow-hidden bg-white"
              >
                {/* Visual Thumbnail */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                  <Image
                    src={service.imageUrl}
                    alt={service.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                  <div className="absolute top-2.5 left-2.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#0C122A]/85 text-white backdrop-blur border border-white/20">
                      <Wrench className="w-3 h-3 text-[#E8701A]" />
                      <span className="capitalize">{service.category}</span>
                    </span>
                  </div>
                  <div className="absolute top-2.5 right-2.5">
                    <span className="text-[10px] font-medium text-white bg-black/60 px-2 py-0.5 rounded-full border border-white/10">
                      {service.duration}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-[#1B2A4A] mb-1.5 leading-snug group-hover:text-[#E8701A] transition-colors">
                      {service.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed">
                      {service.tagline}
                    </p>

                    <div className="space-y-1.5 mb-4 border-t border-slate-100 pt-3">
                      {service.highlights.slice(0, 2).map((item, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-0 pt-3 border-t border-slate-100 mt-auto flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">
                        Starting from
                      </span>
                      <span className="text-base font-extrabold text-[#1B2A4A]">
                        {formatPaise(service.basePricePaise)}
                      </span>
                    </div>
                    <Button
                      href={`/book?service=${encodeURIComponent(service.id)}`}
                      variant="accent"
                      size="sm"
                    >
                      Book
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── WORKSHOP GALLERY PREVIEW ─────────────────────── */}
      <section className="py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E8701A] mb-2">
                <Camera className="w-4 h-4" />
                Workshop Visual Tour
              </div>
              <h2 className="text-3xl font-black text-[#1B2A4A] tracking-tight">
                Inside Our Shantipuram Facility
              </h2>
              <p className="text-sm text-slate-500 max-w-xl mt-1">
                Inspect our hydraulic lifting bays, computerized ECU diagnostic stations, and tyre &
                brake equipment.
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <Button href="/gallery" variant="outline" size="sm">
                Explore Full Gallery (8 Photos)
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {previewGallery.map((item) => (
              <Card
                key={item.id}
                className="group overflow-hidden border-slate-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-white flex flex-col"
              >
                <div className="relative aspect-[16/11] w-full overflow-hidden bg-slate-900">
                  <Image
                    src={item.imageUrl}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                  <div className="absolute top-2.5 left-2.5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#0C122A]/85 text-white backdrop-blur border border-white/20">
                      {item.categoryLabel}
                    </span>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-xs text-[#1B2A4A] group-hover:text-[#E8701A] transition-colors line-clamp-1 mb-1">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                      {item.caption}
                    </p>
                  </div>
                  <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <Link
                      href="/gallery"
                      className="text-[11px] font-semibold text-[#1B2A4A] hover:text-[#E8701A]"
                    >
                      View Details
                    </Link>
                    <Link
                      href="/book"
                      className="text-[11px] font-medium text-[#E8701A] hover:underline"
                    >
                      Book Bay &rarr;
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY CHOOSE SHREE RAM MOTORS ──────────────────── */}
      <section id="about" className="py-20 bg-[#F8F9FB] scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E8701A] block mb-2">
              The Shree Ram Motors Standard
            </span>
            <h2 className="text-3xl font-black text-[#1B2A4A] tracking-tight">
              Why Discerning Car Owners Trust Us
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Automotive maintenance built on genuine technical precision and transparent itemized
              billing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-3 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-[#1B2A4A] text-[#E8701A] flex items-center justify-center font-bold text-lg">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#1B2A4A]">100% Genuine OEM / OES Spares</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                We strictly install verified OEM and reputable OES replacement components from
                trusted brands like Bosch, Brembo, Mobis, and Castrol. No counterfeit or refurbished
                compromises.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-3 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-[#1B2A4A] text-[#E8701A] flex items-center justify-center font-bold text-lg">
                <Sliders className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#1B2A4A]">
                Digital Job Cards & Zero Hidden Charges
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Before a wrench is turned, our supervisor issues a digital job card detailing
                diagnosis, recommended parts, and exact labor. Work proceeds strictly upon your
                approval.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-3 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-[#1B2A4A] text-[#E8701A] flex items-center justify-center font-bold text-lg">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#1B2A4A]">Advanced Computerized Scanners</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Modern cars are computers on wheels. Our bays feature OBD-II bi-directional
                diagnostic scanners capable of communicating with engine ECUs, ABS, transmissions,
                and climate systems.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4-STEP STREAMLINED PROCESS ─────────────────────── */}
      <section id="process" className="py-20 bg-white border-t border-slate-200 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E8701A] block mb-2">
              Simple & Transparent
            </span>
            <h2 className="text-3xl font-black text-[#1B2A4A] tracking-tight">
              How Your Service Works
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Four streamlined steps from your phone to a fully serviced vehicle ready for the road.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="relative p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-orange-100 text-[#E8701A] flex items-center justify-center font-black text-sm">
                01
              </div>
              <h4 className="text-base font-bold text-[#1B2A4A]">Online Booking</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Pick your preferred service, select date & time slot, and submit vehicle details in
                under 2 minutes.
              </p>
            </div>

            <div className="relative p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-slate-200 text-[#1B2A4A] flex items-center justify-center font-black text-sm">
                02
              </div>
              <h4 className="text-base font-bold text-[#1B2A4A]">Inspection & Job Card</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Our supervisor performs an intake check, records odometer, and creates an itemized
                digital job card.
              </p>
            </div>

            <div className="relative p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-slate-200 text-[#1B2A4A] flex items-center justify-center font-black text-sm">
                03
              </div>
              <h4 className="text-base font-bold text-[#1B2A4A]">Precision Servicing</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Trained technicians complete the work with torque specifications, OEM parts, and a
                quality assurance test.
              </p>
            </div>

            <div className="relative p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-sm">
                04
              </div>
              <h4 className="text-base font-bold text-[#1B2A4A]">Delivery & GST Invoice</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Collect your vehicle washed and ready with a clear GST invoice and comprehensive
                service checklist.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── VERIFIED LOCATION & DIRECTIONS SECTION ─────────── */}
      <section className="py-16 bg-[#F8F9FB] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E8701A]">
                  <MapPin className="w-4 h-4" />
                  Verified Workshop Facility
                </div>
                <h3 className="text-2xl font-black text-[#1B2A4A]">
                  Visit Shree Ram Motors in Shantipuram, Phaphamau
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Conveniently situated along the Prayagraj - Pratapgarh Road. Complete multi-brand car
                  care with dedicated customer parking and service bays.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-800 block mb-0.5">Physical Address</span>
                    <span className="text-slate-600 leading-relaxed">{WORKSHOP_CONFIG.address}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-800 block mb-0.5">Operating Hours</span>
                    <span className="text-slate-600">{WORKSHOP_CONFIG.operatingHours.weekdays}</span>
                    <span className="block text-amber-700 text-[11px] mt-0.5">
                      {WORKSHOP_CONFIG.operatingHours.friday}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <a
                    href={WORKSHOP_CONFIG.geo.mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B2A4A] hover:bg-[#0C122A] text-white text-xs font-semibold transition-colors"
                  >
                    <Navigation className="w-4 h-4 text-[#E8701A]" />
                    Get Google Maps Directions
                  </a>
                  <Button href="/contact" variant="outline" size="sm">
                    Contact Service Supervisor
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-5 h-64 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex flex-col items-center justify-center text-center p-6 relative">
                <MapPin className="w-10 h-10 text-[#E8701A] mb-2 animate-bounce" />
                <h4 className="text-sm font-bold text-[#1B2A4A]">Shree Ram Motors</h4>
                <p className="text-xs text-slate-600 mt-1 max-w-xs">
                  {WORKSHOP_CONFIG.addressShort}
                </p>
                <div className="mt-3 font-mono text-[11px] text-slate-500 bg-white px-2.5 py-1 rounded border border-slate-200">
                  GPS: {WORKSHOP_CONFIG.geo.latitude.toFixed(4)}, {WORKSHOP_CONFIG.geo.longitude.toFixed(4)}
                </div>
                <a
                  href={WORKSHOP_CONFIG.geo.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1 text-xs text-[#E8701A] font-semibold hover:underline"
                >
                  Open in Maps Application &rarr;
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CALL TO ACTION BANNER ─────────────────────────── */}
      <section className="bg-[#1B2A4A] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <Badge
            variant="orange"
            className="bg-[#E8701A]/20 text-orange-300 border-[#E8701A]/40 text-xs"
          >
            Reserve Your Time Slot
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white max-w-2xl mx-auto">
            Ready to give your car the expert care it deserves?
          </h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto">
            Schedule a service appointment today with Shree Ram Motors in Shantipuram, Phaphamau.
            No upfront booking charges.
          </p>
          <div className="flex flex-wrap justify-center items-center gap-4 pt-2">
            <Button href="/book" variant="accent" size="lg">
              Book a Service Now
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button
              href="/contact"
              variant="outline"
              size="lg"
              className="border-white/30 text-white bg-transparent hover:bg-white/10"
            >
              Contact Workshop
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
