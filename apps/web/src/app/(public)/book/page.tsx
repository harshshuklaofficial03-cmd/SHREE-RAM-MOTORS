'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { PUBLIC_SERVICES, MockBooking } from '@/lib/mock-data';
import { TIME_SLOTS } from '@srm/config';
import { WORKSHOP_CONFIG } from '@/lib/config';
import {
  Calendar,
  Car,
  User,
  CheckCircle2,
  Wrench,
  ShieldCheck,
  MessageCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Select, Label } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function BookServicePage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen p-12 text-center text-xs text-slate-400 flex items-center justify-center">
          Loading booking system...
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
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [confirmedBooking, setConfirmedBooking] = React.useState<MockBooking | null>(null);

  // Set min date to tomorrow
  const minDate = React.useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  }, []);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Customer name is required';
    }

    const cleanPhone = formData.customerPhone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      newErrors.customerPhone = 'Please enter a valid 10-digit Indian phone number';
    }

    if (!formData.registrationNumber.trim()) {
      newErrors.registrationNumber = 'Car registration number is required (e.g. DL 01 AB 1234)';
    }

    if (!formData.carModel.trim()) {
      newErrors.carModel = 'Car model is required (e.g. Hyundai Creta / Honda City)';
    }

    if (!formData.preferredDate) {
      newErrors.preferredDate = 'Please select a preferred date for servicing';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    let generatedCode = `SRM-BK-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(2500) : undefined,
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
      if (json.success && json.data?.bookingCode) {
        generatedCode = json.data.bookingCode;
      }
    } catch {
      // In demo or offline mode, continue with generatedCode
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

    // Store into localStorage to link with Manager Dashboard in demo mode
    try {
      const stored = localStorage.getItem('srm_bookings');
      const list = stored ? JSON.parse(stored) : [];
      localStorage.setItem('srm_bookings', JSON.stringify([newBooking, ...list]));
    } catch (err) {
      console.error('Storage error', err);
    }

    setConfirmedBooking(newBooking);
    setIsSubmitting(false);
  };

  return (
    <div className="flex flex-col">
      {/* ── HEADER BANNER ─────────────────────────────────── */}
      <section className="bg-gradient-to-r from-[#0C122A] via-[#162240] to-[#1B2A4A] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E8701A] block mb-2">
              Online Appointment Portal
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Schedule Your Car Service
            </h1>
            <p className="text-sm text-slate-300 mt-2">
              Reserve your bay in under 2 minutes. Our workshop supervisor will review your
              requested service and confirm your slot.
            </p>
          </div>
        </div>
      </section>

      {/* ── MAIN BOOKING SECTION ───────────────────────────── */}
      <section className="py-12 bg-[#F8F9FB]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {confirmedBooking ? (
            /* ── BOOKING CONFIRMATION SCREEN ───────────────── */
            <Card className="p-8 sm:p-12 border-emerald-200 bg-white shadow-xl animate-fade-in max-w-2xl mx-auto text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <Badge variant="success" className="mb-2">
                  Booking Request Received
                </Badge>
                <h2 className="text-2xl font-black text-[#1B2A4A]">Appointment Registered!</h2>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Your service appointment request has been logged into the Shree Ram Motors
                  management system.
                </p>
              </div>

              {/* Booking Reference Card */}
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-3 text-xs">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <span className="text-slate-500 font-medium">Booking Reference</span>
                  <span className="font-mono font-bold text-sm text-[#1B2A4A]">
                    {confirmedBooking.bookingCode}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 py-1">
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">
                      Vehicle
                    </span>
                    <span className="font-semibold text-slate-800">
                      {confirmedBooking.registrationNumber}
                    </span>
                    <span className="text-slate-500 block text-[11px]">
                      {confirmedBooking.carModel}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">
                      Customer
                    </span>
                    <span className="font-semibold text-slate-800">
                      {confirmedBooking.customerName}
                    </span>
                    <span className="text-slate-500 block text-[11px]">
                      {confirmedBooking.customerPhone}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-3">
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">
                      Service
                    </span>
                    <span className="font-semibold text-slate-800">
                      {confirmedBooking.serviceCategory}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">
                      Date & Slot
                    </span>
                    <span className="font-semibold text-slate-800">
                      {confirmedBooking.preferredDate}
                    </span>
                    <span className="text-slate-500 block text-[11px]">
                      {confirmedBooking.preferredTimeSlot}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-orange-50 border border-orange-200/80 text-left text-xs text-orange-950 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#E8701A] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">What Happens Next:</span>
                  <span className="text-[11px] text-orange-900 mt-0.5 block leading-relaxed">
                    Our workshop supervisor will inspect bay availability and send an SMS/WhatsApp
                    confirmation. Bring your car at the scheduled time for physical intake.
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
                <a
                  href={`https://wa.me/${WORKSHOP_CONFIG.whatsappNumber}?text=Hi%20Shree%20Ram%20Motors,%20I%20just%20booked%20service%20with%20reference%20${confirmedBooking.bookingCode}%20for%20vehicle%20${confirmedBooking.registrationNumber}.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Notify on WhatsApp
                </a>

                <Button href="/dashboard/bookings" variant="outline" size="md">
                  View in Manager Dashboard
                </Button>

                <Button
                  variant="ghost"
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
                      preferredTimeSlot: TIME_SLOTS[0] || '10:00 - 11:00',
                      notes: '',
                    });
                  }}
                >
                  Book Another Vehicle
                </Button>
              </div>
            </Card>
          ) : (
            /* ── SERVICE BOOKING FORM ──────────────────────── */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8">
                <Card className="p-6 sm:p-8 border-slate-200 shadow-sm">
                  <div className="border-b border-slate-100 pb-4 mb-6">
                    <h2 className="text-xl font-bold text-[#1B2A4A]">Service Intake Details</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Please enter your contact details and car specifications below.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Customer Information */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#E8701A] mb-3 flex items-center gap-1.5">
                        <User className="w-4 h-4" />
                        1. Customer Information
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="cust-name">Full Name *</Label>
                          <Input
                            id="cust-name"
                            placeholder="e.g. Rajesh Sharma"
                            value={formData.customerName}
                            onChange={(e) =>
                              setFormData({ ...formData, customerName: e.target.value })
                            }
                            error={errors.customerName}
                          />
                        </div>
                        <div>
                          <Label htmlFor="cust-phone">Mobile Number (10 digits) *</Label>
                          <Input
                            id="cust-phone"
                            type="tel"
                            placeholder="e.g. 98112 34567"
                            value={formData.customerPhone}
                            onChange={(e) =>
                              setFormData({ ...formData, customerPhone: e.target.value })
                            }
                            error={errors.customerPhone}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Vehicle Details */}
                    <div className="border-t border-slate-100 pt-5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#E8701A] mb-3 flex items-center gap-1.5">
                        <Car className="w-4 h-4" />
                        2. Vehicle Information
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="reg-no">Registration Number (Number Plate) *</Label>
                          <Input
                            id="reg-no"
                            placeholder="e.g. DL 08 CA 3942"
                            value={formData.registrationNumber}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                registrationNumber: e.target.value.toUpperCase(),
                              })
                            }
                            error={errors.registrationNumber}
                          />
                        </div>
                        <div>
                          <Label htmlFor="car-model">Car Make & Model *</Label>
                          <Input
                            id="car-model"
                            placeholder="e.g. Hyundai Creta 1.5 SX / Honda City"
                            value={formData.carModel}
                            onChange={(e) => setFormData({ ...formData, carModel: e.target.value })}
                            error={errors.carModel}
                          />
                        </div>
                      </div>

                      <div className="mt-4">
                        <Label htmlFor="fuel-type">Fuel / Powertrain Type</Label>
                        <Select
                          id="fuel-type"
                          value={formData.fuelType}
                          onChange={(e) => setFormData({ ...formData, fuelType: e.target.value })}
                        >
                          <option value="PETROL">Petrol</option>
                          <option value="DIESEL">Diesel</option>
                          <option value="CNG">CNG / Dual Fuel</option>
                          <option value="ELECTRIC">Electric Vehicle (EV)</option>
                          <option value="HYBRID">Strong / Mild Hybrid</option>
                        </Select>
                      </div>
                    </div>

                    {/* Service & Appointment Details */}
                    <div className="border-t border-slate-100 pt-5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#E8701A] mb-3 flex items-center gap-1.5">
                        <Wrench className="w-4 h-4" />
                        3. Required Service & Preferred Date
                      </h4>

                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="service-req">Service Required *</Label>
                          <Select
                            id="service-req"
                            value={formData.serviceCategory}
                            onChange={(e) =>
                              setFormData({ ...formData, serviceCategory: e.target.value })
                            }
                          >
                            {PUBLIC_SERVICES.map((s) => (
                              <option key={s.id} value={s.name}>
                                {s.name} (from ₹{(s.basePricePaise / 100).toLocaleString('en-IN')})
                              </option>
                            ))}
                            <option value="General Inspection & Quotation">
                              General Inspection & Custom Repair
                            </option>
                          </Select>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="pref-date">Preferred Service Date *</Label>
                            <Input
                              id="pref-date"
                              type="date"
                              min={minDate}
                              value={formData.preferredDate}
                              onChange={(e) =>
                                setFormData({ ...formData, preferredDate: e.target.value })
                              }
                              error={errors.preferredDate}
                            />
                          </div>

                          <div>
                            <Label htmlFor="pref-slot">Preferred Arrival Time Slot</Label>
                            <Select
                              id="pref-slot"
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
                          <Label htmlFor="notes">Optional Notes / Reported Symptoms</Label>
                          <Textarea
                            id="notes"
                            placeholder="Describe any warning indicators, unusual noises, specific vibrations, or requested items..."
                            rows={3}
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <Button
                        type="submit"
                        variant="accent"
                        size="lg"
                        isLoading={isSubmitting}
                        className="w-full text-base justify-center"
                      >
                        <Calendar className="w-5 h-5 mr-2" />
                        Confirm Service Booking Request
                      </Button>
                    </div>
                  </form>
                </Card>
              </div>

              {/* Right: Booking Summary / Workshop Promises */}
              <div className="lg:col-span-4 space-y-5">
                <Card className="p-6 border-slate-200 bg-white">
                  <h4 className="text-sm font-bold text-[#1B2A4A] mb-3 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Workshop Service Guarantee
                  </h4>
                  <ul className="space-y-2.5 text-xs text-slate-600">
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E8701A] mt-1.5 shrink-0" />
                      <span>Zero advance payment needed to register a booking.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E8701A] mt-1.5 shrink-0" />
                      <span>Itemized digital job card issued prior to work commencement.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E8701A] mt-1.5 shrink-0" />
                      <span>Authentic OEM parts matching your vehicle make.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E8701A] mt-1.5 shrink-0" />
                      <span>GST compliant bill provided with warranty on parts.</span>
                    </li>
                  </ul>
                </Card>

                <Card className="p-5 border-slate-200 bg-slate-50/70 text-xs text-slate-500 space-y-2">
                  <span className="font-bold text-slate-700 block">Need Immediate Assistance?</span>
                  <p>
                    If your car has broken down or needs towing, contact our workshop helpline
                    directly:
                  </p>
                  <p className="font-mono text-orange-600 font-semibold">{WORKSHOP_CONFIG.phone}</p>
                </Card>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
