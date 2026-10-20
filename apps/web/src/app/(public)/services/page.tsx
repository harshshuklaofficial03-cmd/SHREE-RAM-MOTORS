'use client';

import * as React from 'react';
import Image from 'next/image';
import { PUBLIC_SERVICES } from '@/lib/mock-data';
import { formatPaise } from '@/lib/utils';
import {
  Wrench,
  Activity,
  ShieldAlert,
  Zap,
  Settings,
  Wind,
  CheckCircle2,
  Clock,
  ArrowRight,
  HelpCircle,
  Camera,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

const SERVICE_CATEGORIES = [
  { id: 'all', label: 'All Services' },
  { id: 'periodic', label: 'Periodic Maintenance' },
  { id: 'diagnostics', label: 'ECU Diagnostics' },
  { id: 'brakes', label: 'Brake Care' },
  { id: 'battery', label: 'Battery & Electrical' },
  { id: 'repairs', label: 'Mechanical & Repairs' },
  { id: 'ac', label: 'Car AC & Cooling' },
];

export default function ServicesPage() {
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');

  // Sync hash from URL if navigated from footer links like /services#brakes
  React.useEffect(() => {
    const handleHash = () => {
      if (typeof window !== 'undefined' && window.location.hash) {
        const hash = window.location.hash.replace('#', '');
        if (SERVICE_CATEGORIES.some((c) => c.id === hash)) {
          setSelectedCategory(hash);
          const el = document.getElementById(hash);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const filteredServices =
    selectedCategory === 'all'
      ? PUBLIC_SERVICES
      : PUBLIC_SERVICES.filter((s) => s.category === selectedCategory);

  const getServiceIcon = (category: string) => {
    switch (category) {
      case 'periodic':
        return <Wrench className="w-6 h-6 text-[#E8701A]" />;
      case 'diagnostics':
        return <Activity className="w-6 h-6 text-[#E8701A]" />;
      case 'brakes':
        return <ShieldAlert className="w-6 h-6 text-[#E8701A]" />;
      case 'battery':
        return <Zap className="w-6 h-6 text-[#E8701A]" />;
      case 'repairs':
        return <Settings className="w-6 h-6 text-[#E8701A]" />;
      case 'ac':
        return <Wind className="w-6 h-6 text-[#E8701A]" />;
      default:
        return <Wrench className="w-6 h-6 text-[#E8701A]" />;
    }
  };

  return (
    <div className="flex flex-col">
      {/* ── HEADER BANNER ─────────────────────────────────── */}
      <section className="bg-gradient-to-r from-[#0C122A] via-[#162240] to-[#1B2A4A] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E8701A] block mb-2">
              Workshop Service Catalog
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
              Specialized Automotive Services
            </h1>
            <p className="text-sm text-slate-300 mt-3 leading-relaxed">
              Every vehicle serviced at Shree Ram Motors receives factory-standard attention,
              authentic OEM replacement parts, and thorough diagnostic scanning.
            </p>
          </div>
        </div>
      </section>

      {/* ── FILTER TABS & SERVICE LIST ─────────────────────── */}
      <section className="py-12 bg-[#F8F9FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
            {SERVICE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer active:scale-95 transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-[#1B2A4A] text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Service Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredServices.map((service) => (
              <Card
                key={service.id}
                id={service.category}
                className="group flex flex-col justify-between hover:shadow-xl transition-all border-slate-200/90 overflow-hidden scroll-mt-28 bg-white"
              >
                {/* Service Visual Header with Next.js Image */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                  <Image
                    src={service.imageUrl}
                    alt={service.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C122A]/80 via-transparent to-transparent opacity-70" />

                  {/* Category Pill Tag */}
                  <div className="absolute top-3 left-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#0C122A]/90 text-white backdrop-blur border border-white/20">
                      {getServiceIcon(service.category)}
                      <span className="capitalize">{service.category}</span>
                    </span>
                  </div>

                  {/* Duration Tag */}
                  <div className="absolute top-3 right-3">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white bg-black/60 backdrop-blur px-2.5 py-1 rounded-full border border-white/10">
                      <Clock className="w-3.5 h-3.5 text-orange-400" />
                      {service.duration}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-lg font-bold text-[#1B2A4A] mb-1.5 group-hover:text-[#E8701A] transition-colors">
                    {service.name}
                  </h3>
                  <p className="text-xs font-medium text-[#E8701A] mb-3">{service.tagline}</p>
                  <p className="text-xs text-slate-500 mb-5 leading-relaxed">
                    {service.description}
                  </p>

                  {/* Highlights / Checkpoints list */}
                  <div className="space-y-2 border-t border-slate-100 pt-4 mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Key Checkpoints & Tasks:
                    </span>
                    {service.highlights.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>

                  {/* Recommended Interval */}
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-[11px] text-slate-600">
                    <span className="font-semibold text-slate-700">Recommended:</span>{' '}
                    {service.recommendedInterval}
                  </div>
                </div>

                {/* Bottom Pricing & CTA */}
                <div className="p-6 pt-0 border-t border-slate-100 mt-auto flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">
                      Estimated from
                    </span>
                    <span className="text-lg font-black text-[#1B2A4A]">
                      {formatPaise(service.basePricePaise)}
                    </span>
                  </div>
                  <Button
                    href={`/book?service=${encodeURIComponent(service.id)}`}
                    variant="accent"
                    size="sm"
                  >
                    Book Service
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Workshop Gallery Banner Link */}
          <div className="mt-12 p-6 rounded-2xl bg-[#0C122A] text-white flex flex-col sm:flex-row items-center justify-between gap-4 border border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#E8701A] shrink-0">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">
                  Want to inspect our workshop equipment and bays?
                </h4>
                <p className="text-xs text-slate-400">
                  Visit our dedicated photo gallery to see diagnostic scanners, hydraulic lifts, and service stations.
                </p>
              </div>
            </div>
            <Button href="/gallery" variant="accent" size="sm" className="shrink-0">
              Explore Workshop Gallery &rarr;
            </Button>
          </div>
        </div>
      </section>

      {/* ── FAQ SECTION ───────────────────────────────────── */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="default" className="text-xs mb-2">
              Frequently Asked Questions
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1B2A4A]">
              Service Guidance & Transparency
            </h2>
          </div>

          <div className="space-y-4">
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <h4 className="text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#E8701A]" />
                How often should I service my car in Indian driving conditions?
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed pl-6">
                Given high stop-and-go traffic, heat, and airborne dust, we recommend a general
                periodic service every 10,000 kilometers or 12 months (whichever comes first), using
                full synthetic engine oil to protect against thermal degradation.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <h4 className="text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#E8701A]" />
                Do you provide an upfront estimate before starting repairs?
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed pl-6">
                Yes. Our supervisor conducts a physical and electronic diagnosis and generates a
                digital job card estimate itemizing parts and labor. We never proceed without your
                explicit approval.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <h4 className="text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#E8701A]" />
                What brands of engine oil and replacement parts do you use?
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed pl-6">
                We use OEM and approved OES brands such as Castrol, Motul, Mobil1, Bosch, Brembo,
                and genuine vehicle manufacturer spares (Hyundai Mobis, Maruti Suzuki Genuine Parts,
                Toyota OEM, Tata Motors Genuine Parts).
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
