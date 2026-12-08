'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { PUBLIC_SERVICES, MockBooking } from '@/lib/mock-data';
import { TIME_SLOTS } from '@srm/config';
import { WORKSHOP_CONFIG } from '@/lib/config';
import { formatPaise } from '@/lib/utils';
import { Calendar, CheckCircle2, Search, ArrowRight, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Select, Label } from '@/components/ui/input';

export default function BookServicePage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-[60vh] p-12 text-center text-xs text-[#64748B] flex items-center justify-center">
          Loading booking desk...
        </div>
      }
    >
      <BookServiceContent />
    </React.Suspense>
  );
}

function BookServiceContent() {
  const searchParams = useSearchParams();
  const preselectedServiceId = searchParams.get('service');

  const [formData, setFormData] = React.useState({
    customerName: '',
    customerPhone: '',
    registrationNumber: '',
    carModel: '',
    fuelType: 'PETROL',
    serviceCategory: preselectedServiceId
      ? PUBLIC_SERVICES.find((s) => s.id === preselectedServiceId)?.name || PUBLIC_SERVICES[0]!.name
      : PUBLIC_SERVICES[0]!.name,
    preferredDate: '',
    preferredTimeSlot: (TIME_SLOTS[0] as string) || '10:00 - 11:00',
    notes: '',
  });

  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [confirmedBooking, setConfirmedBooking] = React.useState<MockBooking | null>(null);

  const selectedServiceObj =
    PUBLIC_SERVICES.find((s) => s.name === formData.serviceCategory) || null;

  const minDate = React.useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  }, []);

  const isFridaySelected = React.useMemo(() => {
    if (!formData.preferredDate) return false;
    const d = new Date(`${formData.preferredDate}T00:00:00`);
    return d.getDay() === 5;
  }, [formData.preferredDate]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Customer name is required';
    }

    const digits = formData.customerPhone.replace(/\D/g, '');
    const clean10 = digits.length >= 10 ? digits.slice(-10) : digits;
    if (!/^[6-9]\d{9}$/.test(clean10)) {
      newErrors.customerPhone = 'Enter a valid 10-digit Indian mobile number';
    }

    if (!formData.registrationNumber.trim()) {
      newErrors.registrationNumber = 'Registration number is required (e.g. UP 70 AB 1234)';
    }

    if (!formData.carModel.trim()) {
      newErrors.carModel = 'Car make and model is required';
    }

    if (!formData.preferredDate) {
      newErrors.preferredDate = 'Select a preferred date for servicing';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validateForm()) return;

    setIsSubmitting(true);

    let generatedCode = `SRM-BK-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal:
          typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal
            ? AbortSignal.timeout(10000)
            : undefined,
        body: JSON.stringify({
          customerName: formData.customerName.trim(),
          customerPhone: formData.customerPhone.replace(/\D/g, '').slice(-10),
          registrationNumber: formData.registrationNumber.toUpperCase().trim(),
          carModel: formData.carModel.trim(),
          fuelType: formData.fuelType,
          serviceCategory: formData.serviceCategory,
          preferredDate: formData.preferredDate,
          preferredTimeSlot: formData.preferredTimeSlot,
          notes: formData.notes.trim() || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setSubmitError(
          json?.error?.message || 'Unable to submit booking. Please verify your details.',
        );
        setIsSubmitting(false);
        return;
      }
      if (json.data?.bookingCode) {
        generatedCode = json.data.bookingCode;
      }
    } catch {
      // Offline / unreachable fallback
    }

    const newBooking: MockBooking = {
      id: `bk-${Date.now()}`,
      bookingCode: generatedCode,
      customerName: formData.customerName.trim(),
      customerPhone: `+91 ${formData.customerPhone.replace(/\D/g, '').slice(-10)}`,
      registrationNumber: formData.registrationNumber.toUpperCase().trim(),
      carModel: `${formData.carModel.trim()} (${formData.fuelType})`,
      serviceCategory: formData.serviceCategory,
      preferredDate: formData.preferredDate,
      preferredTimeSlot: formData.preferredTimeSlot,
      notes: formData.notes.trim() || 'No additional notes provided.',
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    try {
      const stored = localStorage.getItem('srm_bookings');
      const list = stored ? JSON.parse(stored) : [];
      localStorage.setItem('srm_bookings', JSON.stringify([newBooking, ...list]));
    } catch {
      // ignore storage errors
    }

    setConfirmedBooking(newBooking);
    setIsSubmitting(false);
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <section className="bg-[#0F172A] text-white border-b border-[#1E293B] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#FB923C] mb-2">
            Online Appointment Desk
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Book a Service Bay
          </h1>
          <p className="text-sm text-[#94A3B8] mt-2 max-w-xl">
            Schedule your vehicle intake at Shree Ram Motors, Shantipuram. No upfront booking fee
            is required.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-10 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {confirmedBooking ? (
            <div
              role="status"
              aria-live="polite"
              className="max-w-2xl mx-auto rounded-lg border border-[#E2E8F0] bg-white p-6 sm:p-8 space-y-6 animate-fade-in"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    Booking Registered
                  </p>
                  <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] mt-0.5">
                    Reference: <span className="font-mono">{confirmedBooking.bookingCode}</span>
                  </h2>
                  <p className="text-xs text-[#64748B] mt-1">
                    Save this reference code to track intake inspection, estimate approval, and
                    delivery status.
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                <div>
                  <dt className="text-[#64748B]">Vehicle</dt>
                  <dd className="font-bold text-[#0F172A] mt-0.5 font-mono">
                    {confirmedBooking.registrationNumber}
                  </dd>
                  <dd className="text-[#64748B]">{confirmedBooking.carModel}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Customer</dt>
                  <dd className="font-bold text-[#0F172A] mt-0.5">
                    {confirmedBooking.customerName}
                  </dd>
                  <dd className="text-[#64748B] font-mono">{confirmedBooking.customerPhone}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Requested Service</dt>
                  <dd className="font-semibold text-[#111827] mt-0.5">
                    {confirmedBooking.serviceCategory}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Preferred Slot</dt>
                  <dd className="font-semibold text-[#111827] mt-0.5">
                    {confirmedBooking.preferredDate} · {confirmedBooking.preferredTimeSlot}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  href={`/track?code=${encodeURIComponent(confirmedBooking.bookingCode)}`}
                  variant="accent"
                  size="md"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  Track This Booking
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setConfirmedBooking(null);
                    setFormData({
                      customerName: '',
                      customerPhone: '',
                      registrationNumber: '',
                      carModel: '',
                      fuelType: 'PETROL',
                      serviceCategory: PUBLIC_SERVICES[0]!.name,
                      preferredDate: '',
                      preferredTimeSlot: (TIME_SLOTS[0] as string) || '10:00 - 11:00',
                      notes: '',
                    });
                  }}
                >
                  Book Another Vehicle
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8">
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="rounded-lg border border-[#E2E8F0] bg-white p-6 sm:p-8 space-y-7"
                >
                  {/* Section 1: Owner */}
                  <fieldset className="space-y-4">
                    <legend className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                      1. Owner Details
                    </legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="cust-name">Full Name *</Label>
                        <Input
                          id="cust-name"
                          name="customerName"
                          autoComplete="name"
                          required
                          placeholder="e.g. Rajesh Sharma"
                          value={formData.customerName}
                          onChange={(e) => {
                            setFormData({ ...formData, customerName: e.target.value });
                            if (errors.customerName) setErrors({ ...errors, customerName: '' });
                          }}
                          error={errors.customerName}
                        />
                      </div>
                      <div>
                        <Label htmlFor="cust-phone">Mobile Number (10 digits) *</Label>
                        <Input
                          id="cust-phone"
                          name="customerPhone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          required
                          placeholder="e.g. 98112 34567"
                          value={formData.customerPhone}
                          onChange={(e) => {
                            setFormData({ ...formData, customerPhone: e.target.value });
                            if (errors.customerPhone) setErrors({ ...errors, customerPhone: '' });
                          }}
                          error={errors.customerPhone}
                        />
                      </div>
                    </div>
                  </fieldset>

                  {/* Section 2: Vehicle */}
                  <fieldset className="space-y-4 pt-6 border-t border-[#E2E8F0]">
                    <legend className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                      2. Vehicle Information
                    </legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="reg-no">Registration Number *</Label>
                        <Input
                          id="reg-no"
                          name="registrationNumber"
                          autoCapitalize="characters"
                          spellCheck={false}
                          required
                          placeholder="e.g. UP 70 AB 1234"
                          value={formData.registrationNumber}
                          onChange={(e) => {
                            setFormData({
                              ...formData,
                              registrationNumber: e.target.value.toUpperCase(),
                            });
                            if (errors.registrationNumber) {
                              setErrors({ ...errors, registrationNumber: '' });
                            }
                          }}
                          error={errors.registrationNumber}
                        />
                      </div>
                      <div>
                        <Label htmlFor="car-model">Make &amp; Model *</Label>
                        <Input
                          id="car-model"
                          name="carModel"
                          required
                          placeholder="e.g. Hyundai Creta 1.5 SX"
                          value={formData.carModel}
                          onChange={(e) => {
                            setFormData({ ...formData, carModel: e.target.value });
                            if (errors.carModel) setErrors({ ...errors, carModel: '' });
                          }}
                          error={errors.carModel}
                        />
                      </div>
                    </div>

                    <div className="sm:w-1/2 sm:pr-2">
                      <Label htmlFor="fuel-type">Fuel / Powertrain</Label>
                      <Select
                        id="fuel-type"
                        name="fuelType"
                        value={formData.fuelType}
                        onChange={(e) => setFormData({ ...formData, fuelType: e.target.value })}
                      >
                        <option value="PETROL">Petrol</option>
                        <option value="DIESEL">Diesel</option>
                        <option value="CNG">CNG / Dual Fuel</option>
                        <option value="ELECTRIC">Electric (EV)</option>
                        <option value="HYBRID">Hybrid</option>
                      </Select>
                    </div>
                  </fieldset>

                  {/* Section 3: Service & Date */}
                  <fieldset className="space-y-4 pt-6 border-t border-[#E2E8F0]">
                    <legend className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                      3. Service Package &amp; Schedule
                    </legend>
                    <div>
                      <Label htmlFor="service-req">Service Required *</Label>
                      <Select
                        id="service-req"
                        name="serviceCategory"
                        value={formData.serviceCategory}
                        onChange={(e) =>
                          setFormData({ ...formData, serviceCategory: e.target.value })
                        }
                      >
                        {PUBLIC_SERVICES.map((s) => (
                          <option key={s.id} value={s.name}>
                            {s.name} (From {formatPaise(s.basePricePaise)})
                          </option>
                        ))}
                        <option value="General Inspection & Custom Repair">
                          General Inspection &amp; Custom Repair
                        </option>
                      </Select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="pref-date">Preferred Date *</Label>
                        <Input
                          id="pref-date"
                          name="preferredDate"
                          type="date"
                          min={minDate}
                          required
                          value={formData.preferredDate}
                          onChange={(e) => {
                            setFormData({ ...formData, preferredDate: e.target.value });
                            if (errors.preferredDate) setErrors({ ...errors, preferredDate: '' });
                          }}
                          error={errors.preferredDate}
                        />
                        {isFridaySelected && (
                          <p className="mt-1.5 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                            Note: Fridays are by prior appointment only. Our supervisor will confirm
                            availability.
                          </p>
                        )}
                      </div>

                      <div>
                        <Label htmlFor="pref-slot">Arrival Time Slot</Label>
                        <Select
                          id="pref-slot"
                          name="preferredTimeSlot"
                          value={formData.preferredTimeSlot}
                          onChange={(e) =>
                            setFormData({ ...formData, preferredTimeSlot: e.target.value })
                          }
                        >
                          {TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="notes">Reported Symptoms or Notes (Optional)</Label>
                      <Textarea
                        id="notes"
                        name="notes"
                        placeholder="Warning indicators, unusual noise, brake vibration, or specific requests..."
                        rows={3}
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      />
                    </div>
                  </fieldset>

                  {submitError && (
                    <div
                      role="alert"
                      className="p-3 rounded-md bg-red-50 border border-red-200 text-red-800 text-xs font-medium"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="accent"
                      size="lg"
                      isLoading={isSubmitting}
                      className="w-full sm:w-auto justify-center"
                    >
                      <Calendar className="w-4 h-4" aria-hidden="true" />
                      Submit Booking Request
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </form>
              </div>

              {/* Right: Compact Booking Summary */}
              <aside className="lg:col-span-4 space-y-4">
                <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 space-y-4">
                  <h2 className="font-heading text-base font-bold text-[#0F172A]">
                    Selected Service Summary
                  </h2>
                  <div className="p-3.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5 text-xs">
                    <p className="font-bold text-[#0F172A]">{formData.serviceCategory}</p>
                    {selectedServiceObj ? (
                      <>
                        <p className="text-[#64748B]">{selectedServiceObj.duration}</p>
                        <p className="text-sm font-extrabold text-[#0F172A] tabular-nums pt-1">
                          Starting from {formatPaise(selectedServiceObj.basePricePaise)}
                        </p>
                      </>
                    ) : (
                      <p className="text-[#64748B]">Estimate shared after physical inspection.</p>
                    )}
                  </div>

                  <ul className="space-y-2 text-xs text-[#64748B]">
                    <li>• Zero advance payment required to reserve a slot.</li>
                    <li>• Digital job card &amp; estimate issued before work starts.</li>
                    <li>• Itemized GST invoice provided at delivery.</li>
                  </ul>
                </div>

                <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
                    <Clock className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    Workshop Timings
                  </div>
                  <p className="text-[#64748B]">{WORKSHOP_CONFIG.operatingHours.weekdays}</p>
                  <p className="text-[#64748B]">{WORKSHOP_CONFIG.operatingHours.friday}</p>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
