'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import {
  INITIAL_BOOKINGS,
  INITIAL_JOB_CARDS,
  MockBooking,
  MockJobCard,
} from '@/lib/mock-data';
import { formatPaise } from '@/lib/utils';
import { Search, Check, Wrench, ArrowRight, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

const TRACK_STAGES = [
  { key: 'BOOKED', label: 'Booked' },
  { key: 'INSPECTION', label: 'Intake Check' },
  { key: 'WAITING_PARTS', label: 'Parts / Estimate' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'QUALITY_CHECK', label: 'Quality Check' },
  { key: 'READY_FOR_DELIVERY', label: 'Ready / Complete' },
] as const;

function resolveJobStageIndex(status: MockJobCard['status']): number {
  switch (status) {
    case 'DRAFT':
      return 0;
    case 'INSPECTION':
      return 1;
    case 'WAITING_PARTS':
      return 2;
    case 'IN_PROGRESS':
      return 3;
    case 'QUALITY_CHECK':
      return 4;
    case 'READY_FOR_DELIVERY':
    case 'COMPLETED':
      return 5;
    default:
      return 1;
  }
}

function resolveBookingStageIndex(status: MockBooking['status']): number {
  switch (status) {
    case 'PENDING':
    case 'CONFIRMED':
      return 0;
    case 'IN_PROGRESS':
      return 3;
    case 'COMPLETED':
      return 5;
    default:
      return 0;
  }
}

function normalizeLookup(value: string): string {
  return value.replace(/\s+/g, '').toUpperCase();
}

export default function TrackServicePage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-[60vh] p-12 text-center text-xs text-[#64748B] flex items-center justify-center">
          Loading service tracker...
        </div>
      }
    >
      <TrackServiceContent />
    </React.Suspense>
  );
}

function TrackServiceContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get('code') || '';

  const [query, setQuery] = React.useState(initialCode);
  const [submittedQuery, setSubmittedQuery] = React.useState(initialCode);
  const [storedBookings, setStoredBookings] = React.useState<MockBooking[]>([]);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem('srm_bookings');
      if (raw) {
        setStoredBookings(JSON.parse(raw));
      }
    } catch {
      // ignore
    }
  }, []);

  React.useEffect(() => {
    if (initialCode) {
      setQuery(initialCode);
      setSubmittedQuery(initialCode);
    }
  }, [initialCode]);

  const allBookings = React.useMemo(() => {
    return [
      ...storedBookings,
      ...INITIAL_BOOKINGS.filter((b) => !storedBookings.some((s) => s.bookingCode === b.bookingCode)),
    ];
  }, [storedBookings]);

  const lookupResult = React.useMemo(() => {
    const clean = normalizeLookup(submittedQuery);
    if (!clean) return null;

    const jobCard = INITIAL_JOB_CARDS.find(
      (jc) =>
        normalizeLookup(jc.cardNumber) === clean ||
        normalizeLookup(jc.registrationNumber) === clean,
    );

    const booking = allBookings.find(
      (b) =>
        normalizeLookup(b.bookingCode) === clean ||
        normalizeLookup(b.registrationNumber) === clean,
    );

    if (!jobCard && !booking) return { notFound: true as const };
    return { notFound: false as const, jobCard, booking };
  }, [submittedQuery, allBookings]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(query.trim());
  };

  const renderJobCardSummary = (jc: MockJobCard) => {
    const partsTotal = jc.partsUsed.reduce((acc, p) => acc + p.unitPricePaise * p.quantity, 0);
    const laborTotal = jc.laborItems.reduce((acc, l) => acc + l.amountPaise, 0);
    const subtotal = partsTotal + laborTotal;
    const gst = Math.round(subtotal * 0.18);
    const grandTotal = subtotal + gst;
    const stageIdx = resolveJobStageIndex(jc.status);

    return (
      <div className="rounded-lg border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0]">
        {/* Header Bar */}
        <div className="p-5 sm:p-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-[#0F172A]">{jc.cardNumber}</span>
              <Badge variant={jc.status === 'READY_FOR_DELIVERY' ? 'success' : 'info'}>
                {jc.status.replace(/_/g, ' ')}
              </Badge>
            </div>
            <h2 className="font-heading text-xl font-extrabold text-[#0F172A] mt-1">
              {jc.registrationNumber} · {jc.carModel}
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Supervisor: {jc.supervisorName} · {jc.bayNumber}
            </p>
          </div>
          <div className="sm:text-right text-xs">
            <span className="text-[#64748B] block">Estimated Completion</span>
            <span className="font-semibold text-[#0F172A]">{jc.estimatedCompletion}</span>
          </div>
        </div>

        {/* 6-Stage Progress Stepper */}
        <div className="p-5 sm:p-6 bg-[#F8FAFC]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-4">
            Service Stage Progress
          </p>
          <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {TRACK_STAGES.map((stage, idx) => {
              const completed = idx < stageIdx;
              const current = idx === stageIdx;
              return (
                <li
                  key={stage.key}
                  className={`rounded-md border p-3 text-xs ${
                    current
                      ? 'border-[#EA580C] bg-orange-50/60 text-[#0F172A]'
                      : completed
                        ? 'border-emerald-200 bg-white text-[#0F172A]'
                        : 'border-[#E2E8F0] bg-white text-[#64748B]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[10px] font-bold">0{idx + 1}</span>
                    {completed && <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />}
                    {current && <Wrench className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />}
                  </div>
                  <span className="font-semibold block">{stage.label}</span>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Intake & Diagnosis */}
        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
          <div>
            <span className="text-[#64748B] block font-medium">Intake Odometer</span>
            <span className="font-mono font-bold text-sm text-[#0F172A] tabular-nums mt-0.5 block">
              {jc.odometerIn.toLocaleString('en-IN')} km
            </span>
          </div>
          <div>
            <span className="text-[#64748B] block font-medium">Reported Symptoms</span>
            <p className="text-[#111827] mt-0.5 leading-relaxed">{jc.complaintNotes}</p>
          </div>
          <div>
            <span className="text-[#64748B] block font-medium">Supervisor Inspection Notes</span>
            <p className="text-[#111827] mt-0.5 leading-relaxed">{jc.diagnosisNotes}</p>
          </div>
        </div>

        {/* Itemized Estimate Breakdown */}
        <div className="p-5 sm:p-6 space-y-4">
          <h3 className="font-heading text-sm font-bold text-[#0F172A]">
            Itemized Estimate Summary (Parts &amp; Labor)
          </h3>

          <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] uppercase text-[#64748B]">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    Line Item
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    Type
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-semibold text-right">
                    Qty / Hrs
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-semibold text-right">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {jc.partsUsed.map((part) => (
                  <tr key={part.partNumber}>
                    <td className="px-4 py-2.5 font-medium text-[#111827]">
                      {part.name}{' '}
                      <span className="font-mono text-[11px] text-[#64748B]">
                        ({part.partNumber})
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-[#64748B]">Part</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{part.quantity}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums">
                      {formatPaise(part.unitPricePaise * part.quantity)}
                    </td>
                  </tr>
                ))}
                {jc.laborItems.map((labor, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-2.5 font-medium text-[#111827]">{labor.description}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">Labor</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{labor.hours} hr</td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums">
                      {formatPaise(labor.amountPaise)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="sm:ml-auto sm:max-w-xs space-y-1.5 text-xs pt-2">
            <div className="flex justify-between text-[#64748B]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatPaise(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>GST (18%)</span>
              <span className="font-mono tabular-nums">{formatPaise(gst)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-[#0F172A] pt-2 border-t border-[#E2E8F0]">
              <span>Estimated Total</span>
              <span className="font-mono tabular-nums">{formatPaise(grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderBookingOnlySummary = (bk: MockBooking) => {
    const stageIdx = resolveBookingStageIndex(bk.status);
    return (
      <div className="rounded-lg border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0]">
        <div className="p-5 sm:p-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-[#0F172A]">{bk.bookingCode}</span>
              <Badge variant={bk.status === 'CONFIRMED' ? 'success' : 'warning'}>
                {bk.status}
              </Badge>
            </div>
            <h2 className="font-heading text-xl font-extrabold text-[#0F172A] mt-1">
              {bk.registrationNumber} · {bk.carModel}
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">{bk.serviceCategory}</p>
          </div>
          <div className="sm:text-right text-xs">
            <span className="text-[#64748B] block">Scheduled Slot</span>
            <span className="font-semibold text-[#0F172A]">
              {bk.preferredDate} · {bk.preferredTimeSlot}
            </span>
          </div>
        </div>

        <div className="p-5 sm:p-6 bg-[#F8FAFC]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-3">
            Appointment Progress (Stage {stageIdx + 1} of 6)
          </p>
          <p className="text-xs text-[#111827] leading-relaxed">
            Your appointment is logged in the workshop queue. Once your vehicle arrives at our
            Shantipuram bay, our supervisor will open an itemized digital job card with live stage
            updates.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <section className="bg-[#0F172A] text-white border-b border-[#1E293B] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#FB923C] mb-2">
            Live Service Lookup
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Track Your Vehicle Service
          </h1>
          <p className="text-sm text-[#94A3B8] mt-2 max-w-2xl">
            Enter your Booking Code, Job Card Number, or Vehicle Registration Number to inspect
            workshop stage progress and itemized estimates.
          </p>
        </div>
      </section>

      {/* Search & Results */}
      <section className="py-10 bg-[#F8FAFC] min-h-[520px]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <form
            onSubmit={handleSearch}
            className="rounded-lg border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-4"
          >
            <Label htmlFor="track-query">
              Booking Reference, Job Card Number, or Registration Plate
            </Label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Input
                  id="track-query"
                  name="code"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder="e.g. SRM-JC-2026-089, SRM-BK-2601, or UP 16 BD 5520"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <Button type="submit" variant="accent" size="md" className="shrink-0">
                <Search className="w-4 h-4" aria-hidden="true" />
                Check Status
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#64748B]">
              <span>Sample preview references:</span>
              {['SRM-JC-2026-089', 'SRM-JC-2026-088', 'SRM-BK-2601'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setQuery(sample);
                    setSubmittedQuery(sample);
                  }}
                  className="font-mono text-[11px] px-2 py-1 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#EA580C] transition-colors cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          </form>

          {lookupResult && lookupResult.notFound && (
            <div
              role="status"
              className="rounded-lg border border-[#E2E8F0] bg-white p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs space-y-1">
                  <p className="font-bold text-[#0F172A] text-sm">
                    No matching service record found for &ldquo;{submittedQuery}&rdquo;
                  </p>
                  <p className="text-[#64748B]">
                    Verify the booking code or registration number, or book a new service slot.
                  </p>
                </div>
              </div>
              <Button href="/book" variant="accent" size="sm" className="shrink-0">
                Book a Service
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            </div>
          )}

          {lookupResult && !lookupResult.notFound && (
            <>
              {lookupResult.jobCard
                ? renderJobCardSummary(lookupResult.jobCard)
                : lookupResult.booking
                  ? renderBookingOnlySummary(lookupResult.booking)
                  : null}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
