'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { WORKSHOP_CONFIG } from '@/lib/config';
import { GALLERY_ITEMS, GALLERY_CATEGORIES, GalleryItem } from '@/lib/gallery-data';
import {
  Wrench,
  Camera,
  MapPin,
  Calendar,
  Info,
  Maximize2,
  X,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = React.useState<string>('all');
  const [selectedPhoto, setSelectedPhoto] = React.useState<GalleryItem | null>(null);

  const filteredItems =
    activeCategory === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <div className="flex flex-col">
      {/* ── HEADER BANNER ─────────────────────────────────── */}
      <section className="bg-gradient-to-r from-[#0C122A] via-[#162240] to-[#1B2A4A] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#E8701A] flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5" />
                Workshop Visual Portfolio
              </span>
              <span className="text-[11px] bg-white/10 text-slate-300 px-2 py-0.5 rounded-full border border-white/15 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#E8701A]" />
                {WORKSHOP_CONFIG.addressShort}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
              Workshop Bays & Service Gallery
            </h1>

            <p className="text-sm text-slate-300 mt-3 leading-relaxed">
              Explore our multi-brand automotive care facility, hydraulic lifting bays, computerized
              ECU diagnostic stations, and precision maintenance processes.
            </p>
          </div>
        </div>
      </section>

      {/* ── TRANSPARENCY & OWNER NOTICE BANNER ─────────────── */}
      <section className="bg-amber-50 border-b border-amber-200/80 py-3.5 px-4 sm:px-6 lg:px-8 text-xs text-amber-900">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <p>
              <strong className="font-semibold">Transparency & Copyright Compliance:</strong> In
              adherence to Justdial copyright policies, catalogue images are not scraped. High-resolution
              automotive benchmark visuals are displayed with explicit attribution. Authentic camera
              photos from our Shantipuram workshop can be uploaded directly by management.
            </p>
          </div>
          <Link
            href="/contact"
            className="shrink-0 text-amber-800 hover:text-amber-950 font-semibold underline text-xs"
          >
            Visit Workshop In-Person &rarr;
          </Link>
        </div>
      </section>

      {/* ── FILTER TABS & PHOTO GRID ───────────────────────── */}
      <section className="py-12 bg-[#F8F9FB] min-h-[600px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none">
            {GALLERY_CATEGORIES.map((cat) => {
              const count =
                cat.id === 'all'
                  ? GALLERY_ITEMS.length
                  : GALLERY_ITEMS.filter((i) => i.category === cat.id).length;
              const isSelected = activeCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-[#1B2A4A] text-white shadow-md shadow-navy-900/10'
                      : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isSelected
                        ? 'bg-[#E8701A] text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Photos Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
            {filteredItems.map((item) => (
              <Card
                key={item.id}
                className="group overflow-hidden border-slate-200/90 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-white flex flex-col"
              >
                {/* Image Container with aspect ratio */}
                <div
                  className="relative aspect-[16/11] w-full overflow-hidden bg-slate-900 cursor-pointer"
                  onClick={() => setSelectedPhoto(item)}
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {/* Subtle dark gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                  {/* Category Pill Tag */}
                  <div className="absolute top-3 left-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#0C122A]/85 text-white backdrop-blur border border-white/20">
                      {item.categoryLabel}
                    </span>
                  </div>

                  {/* Expand icon hover trigger */}
                  <button
                    aria-label={`View ${item.title}`}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#E8701A]"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>

                  {/* Footer Attribution Tag */}
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10px] text-white/90">
                    <span className="flex items-center gap-1 font-medium truncate">
                      <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                      Technical Benchmark Visual
                    </span>
                  </div>
                </div>

                {/* Content info */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-[#1B2A4A] group-hover:text-[#E8701A] transition-colors leading-snug mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {item.caption}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <button
                      onClick={() => setSelectedPhoto(item)}
                      className="text-xs font-semibold text-[#1B2A4A] hover:text-[#E8701A] flex items-center gap-1"
                    >
                      Inspect Details
                    </button>
                    <Link
                      href="/book"
                      className="text-xs font-medium text-[#E8701A] hover:underline flex items-center gap-0.5"
                    >
                      Book Bay
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Owner Photo Management Card */}
          <div className="mt-14 p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E8701A]">
                  <Wrench className="w-4 h-4" />
                  Workshop Owner Drop-in Folder
                </div>
                <h3 className="text-xl font-bold text-[#1B2A4A]">
                  Have direct workshop photos of Shree Ram Motors?
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                  Original high-resolution camera photos of your Shantipuram premises, exterior boards,
                  and lifting bays can be dropped directly into{' '}
                  <code className="text-[#E8701A] bg-orange-50 px-1.5 py-0.5 rounded font-mono text-[11px]">
                    /apps/web/public/images/gallery/
                  </code>
                  . The website is architected to seamlessly replace benchmark photography with your
                  verified owner files.
                </p>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
                <Button href="/contact" variant="accent" size="sm">
                  <MapPin className="w-4 h-4 mr-1.5" />
                  Locate Our Workshop
                </Button>
                <Button href="/book" variant="outline" size="sm">
                  <Calendar className="w-4 h-4 mr-1.5" />
                  Schedule Service Bay
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── LIGHTBOX DETAIL MODAL ─────────────────────────── */}
      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Image */}
            <div className="relative aspect-[16/10] w-full bg-slate-900">
              <Image
                src={selectedPhoto.imageUrl}
                alt={selectedPhoto.alt}
                fill
                sizes="(max-width: 768px) 100vw, 800px"
                className="object-cover"
              />
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/90 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-3">
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-[#0C122A]/90 text-white backdrop-blur border border-white/20">
                  {selectedPhoto.categoryLabel}
                </span>
              </div>
            </div>

            {/* Modal Details */}
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-xl font-bold text-[#1B2A4A]">{selectedPhoto.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {selectedPhoto.caption}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                <div className="flex items-center gap-2 font-semibold text-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Service Quality Guarantee
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Every maintenance procedure at Shree Ram Motors strictly follows vehicle manufacturer
                  torque specifications and utilizes authentic OEM or certified OES spare components.
                </p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-slate-400">
                  Location: {WORKSHOP_CONFIG.addressShort}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedPhoto(null)}
                  >
                    Close
                  </Button>
                  <Button
                    href="/book"
                    variant="accent"
                    size="sm"
                  >
                    Book Service Bay
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
