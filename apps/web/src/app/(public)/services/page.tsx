'use client';

import * as React from 'react';
import Image from 'next/image';
import { PUBLIC_SERVICES } from '@/lib/mock-data';
import { formatPaise } from '@/lib/utils';
import { Check, Clock, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const SERVICE_CATEGORIES = [
  { id: 'all', label: 'All Services' },
  { id: 'periodic', label: 'Periodic Maintenance' },
  { id: 'diagnostics', label: 'ECU Diagnostics' },
  { id: 'brakes', label: 'Brake Care' },
  { id: 'battery', label: 'Battery & Electrical' },
  { id: 'repairs', label: 'Mechanical & Engine' },
  { id: 'ac', label: 'Car AC & Cooling' },
] as const;

const FAQS = [
  {
    q: 'How often should periodic maintenance be scheduled?',
    a: 'For typical urban driving conditions in Prayagraj, we recommend periodic servicing every 10,000 km or 12 months, whichever occurs first.',
  },
  {
    q: 'Is an estimate provided before repairs begin?',
    a: 'Yes. Following physical intake and diagnostic scanning, our workshop supervisor issues an itemized digital job card estimate for your approval prior to replacement work.',
  },
  {
    q: 'Which brands and fuel types are serviced?',
    a: 'We service multi-brand passenger vehicles across Petrol, Diesel, CNG, and Hybrid drivetrains using OEM and approved OES replacement components.',
  },
] as const;

export default function ServicesPage() {
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');

  React.useEffect(() => {
    const handleHash = () => {
      if (typeof window !== 'undefined' && window.location.hash) {
        const hash = window.location.hash.replace('#', '');
        if (SERVICE_CATEGORIES.some((c) => c.id === hash)) {
          setSelectedCategory(hash);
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

  return (
    <div className="flex flex-col">
      {/* Page Header */}
      <section className="bg-[#0F172A] text-white border-b border-[#1E293B] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#FB923C] mb-2">
            Workshop Service Catalog
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-white max-w-2xl">
            Vehicle Maintenance &amp; Repair Specifications
          </h1>
          <p className="text-sm text-[#94A3B8] mt-2.5 max-w-2xl leading-relaxed">
            Transparent baseline packages for periodic servicing, diagnostics, brakes, battery, AC,
            and mechanical repairs.
          </p>
        </div>
      </section>

      {/* Filter Bar + Structured Specification Rows */}
      <section className="py-10 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div
            role="tablist"
            aria-label="Service category filter"
            className="flex items-center gap-2 overflow-x-auto pb-2"
          >
            {SERVICE_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 min-h-[38px] rounded-md text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#111827] hover:border-[#CBD5E1]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Horizontal Specification Cards (varied layout, non-repetitive grid) */}
          <div className="space-y-4">
            {filteredServices.map((service) => (
              <article
                key={service.id}
                id={service.category}
                className="rounded-lg border border-[#E2E8F0] bg-white overflow-hidden scroll-mt-24 grid grid-cols-1 lg:grid-cols-12"
              >
                <div className="relative aspect-[16/10] lg:aspect-auto lg:col-span-4 bg-[#0F172A]">
                  <Image
                    src={service.imageUrl}
                    alt={service.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#EA580C]">
                        {service.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {service.duration}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-heading text-xl font-bold text-[#0F172A]">
                        {service.name}
                      </h2>
                      <p className="text-xs font-medium text-[#1E293B] mt-0.5">{service.tagline}</p>
                      <p className="text-xs text-[#64748B] mt-2 leading-relaxed">
                        {service.description}
                      </p>
                    </div>

                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 pt-2 border-t border-[#F1F5F9]">
                      {service.highlights.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-[#111827]"
                        >
                          <Check
                            className="w-3.5 h-3.5 text-[#EA580C] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E2E8F0]">
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-[#64748B] block">
                        Recommended: {service.recommendedInterval}
                      </span>
                      <span className="text-lg font-extrabold text-[#0F172A] tabular-nums">
                        From {formatPaise(service.basePricePaise)}
                      </span>
                    </div>
                    <Button
                      href={`/book?service=${encodeURIComponent(service.id)}`}
                      variant="accent"
                      size="md"
                    >
                      Book This Service
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-12 bg-white border-t border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="font-heading text-2xl font-extrabold text-[#0F172A]">
            Service &amp; Billing FAQ
          </h2>
          <dl className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {FAQS.map((item) => (
              <div key={item.q} className="py-4 space-y-1.5">
                <dt className="text-sm font-bold text-[#0F172A]">{item.q}</dt>
                <dd className="text-xs text-[#64748B] leading-relaxed">{item.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
