'use client';

import * as React from 'react';
import Image from 'next/image';
import { WORKSHOP_CONFIG } from '@/lib/config';
import { GALLERY_ITEMS, GALLERY_CATEGORIES, GalleryItem } from '@/lib/gallery-data';
import { Maximize2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = React.useState<string>('all');
  const [selectedPhoto, setSelectedPhoto] = React.useState<GalleryItem | null>(null);

  const filteredItems =
    activeCategory === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <div className="flex flex-col">
      {/* Header */}
      <section className="bg-[#0F172A] text-white border-b border-[#1E293B] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#FB923C] mb-2">
            {WORKSHOP_CONFIG.addressShort}
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-white max-w-2xl">
            Workshop Bays &amp; Service Equipment
          </h1>
          <p className="text-sm text-[#94A3B8] mt-2.5 max-w-2xl leading-relaxed">
            A visual overview of hydraulic lifting bays, ECU diagnostic scanning, brake assembly
            inspection, battery testing, and wheel balancing operations.
          </p>
        </div>
      </section>

      {/* Filter Bar & Editorial Gallery Grid */}
      <section className="py-10 bg-[#F8FAFC] min-h-[540px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div
            role="tablist"
            aria-label="Gallery categories"
            className="flex items-center gap-2 overflow-x-auto pb-2"
          >
            {GALLERY_CATEGORIES.map((cat) => {
              const count =
                cat.id === 'all'
                  ? GALLERY_ITEMS.length
                  : GALLERY_ITEMS.filter((i) => i.category === cat.id).length;
              const isSelected = activeCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 min-h-[38px] rounded-md text-xs font-semibold whitespace-nowrap border transition-colors flex items-center gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#111827]'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded tabular-nums ${
                      isSelected ? 'bg-[#EA580C] text-white' : 'bg-[#F1F5F9] text-[#64748B]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Varied Grid: Lead feature spans 2 columns on desktop when viewing all */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item, index) => {
              const isLead = activeCategory === 'all' && index === 0;
              return (
                <article
                  key={item.id}
                  className={`rounded-lg border border-[#E2E8F0] bg-white overflow-hidden flex flex-col ${
                    isLead ? 'sm:col-span-2 lg:col-span-2' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedPhoto(item)}
                    className={`relative w-full bg-[#0F172A] overflow-hidden group text-left cursor-pointer ${
                      isLead ? 'aspect-[16/9]' : 'aspect-[16/10]'
                    }`}
                    aria-label={`Inspect ${item.title}`}
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.alt}
                      fill
                      sizes={
                        isLead
                          ? '(max-width: 1024px) 100vw, 66vw'
                          : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
                      }
                      className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                    <span className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#0F172A]/80 text-white opacity-90 group-hover:bg-[#EA580C] transition-colors">
                      <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#EA580C]">
                        {item.categoryLabel}
                      </span>
                      <h2 className="font-heading text-base font-bold text-[#0F172A] mt-0.5">
                        {item.title}
                      </h2>
                      <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{item.caption}</p>
                    </div>
                    <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => setSelectedPhoto(item)}
                        className="font-semibold text-[#0F172A] hover:text-[#EA580C] transition-colors cursor-pointer"
                      >
                        Inspect View
                      </button>
                      <Button
                        href={item.serviceId ? `/book?service=${encodeURIComponent(item.serviceId)}` : '/book'}
                        variant="ghost"
                        size="sm"
                        className="min-h-[32px] px-2 text-xs text-[#EA580C]"
                      >
                        Book Bay
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Native <dialog> Lightbox */}
      <Modal
        isOpen={Boolean(selectedPhoto)}
        onClose={() => setSelectedPhoto(null)}
        title={selectedPhoto?.title || ''}
        description={selectedPhoto?.categoryLabel}
        maxWidth="2xl"
      >
        {selectedPhoto && (
          <div className="space-y-4">
            <div className="relative aspect-[16/10] w-full rounded-md overflow-hidden bg-[#0F172A] border border-[#E2E8F0]">
              <Image
                src={selectedPhoto.imageUrl}
                alt={selectedPhoto.alt}
                fill
                sizes="(max-width: 768px) 100vw, 720px"
                className="object-cover"
              />
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">{selectedPhoto.caption}</p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
              <span className="text-[11px] text-[#64748B]">{WORKSHOP_CONFIG.addressShort}</span>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setSelectedPhoto(null)}>
                  Close
                </Button>
                <Button
                  href={
                    selectedPhoto.serviceId
                      ? `/book?service=${encodeURIComponent(selectedPhoto.serviceId)}`
                      : '/book'
                  }
                  variant="accent"
                  size="sm"
                >
                  Book Related Service
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
