'use client';

import * as React from 'react';
import { WORKSHOP_CONFIG } from '@/lib/config';
import { MapPin, Clock, Mail, Navigation, CheckCircle2, Send, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Label } from '@/components/ui/input';

export default function ContactPage() {
  const [formData, setFormData] = React.useState({
    name: '',
    phone: '',
    email: '',
    carModel: '',
    message: '',
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!formData.name.trim()) nextErrors.name = 'Please enter your name.';
    const digits = formData.phone.replace(/\D/g, '');
    if (digits.length < 10) nextErrors.phone = 'Enter a valid 10-digit mobile number.';
    if (!formData.message.trim()) nextErrors.message = 'Please describe your inquiry.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitted(true);
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <section className="bg-[#0F172A] text-white border-b border-[#1E293B] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#FB923C] mb-2">
            Workshop Desk
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-white max-w-2xl">
            Contact Shree Ram Motors
          </h1>
          <p className="text-sm text-[#94A3B8] mt-2.5 max-w-2xl leading-relaxed">
            Reach our Shantipuram service desk for repair estimates, diagnostic scheduling, or
            workshop directions.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-10 lg:py-14 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Verified Workshop Channels */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-lg border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0]">
              <div className="p-5 flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1.5 text-xs">
                  <h2 className="font-heading text-sm font-bold text-[#0F172A]">
                    Workshop Address
                  </h2>
                  <p className="text-[#64748B] leading-relaxed">{WORKSHOP_CONFIG.address}</p>
                  <p className="text-[#64748B]">
                    Landmark: {WORKSHOP_CONFIG.addressDetails.landmark}
                  </p>
                  <a
                    href={WORKSHOP_CONFIG.geo.mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#EA580C] hover:text-[#C2410C] font-semibold pt-1"
                  >
                    <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                    Open Google Maps Directions
                  </a>
                </div>
              </div>

              <div className="p-5 flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1 text-xs">
                  <h2 className="font-heading text-sm font-bold text-[#0F172A]">
                    Operating Hours
                  </h2>
                  <p className="text-[#111827] font-medium">
                    {WORKSHOP_CONFIG.operatingHours.weekdays}
                  </p>
                  <p className="text-[#64748B]">{WORKSHOP_CONFIG.operatingHours.friday}</p>
                </div>
              </div>

              <div className="p-5 flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1 text-xs">
                  <h2 className="font-heading text-sm font-bold text-[#0F172A]">Direct Desk</h2>
                  {WORKSHOP_CONFIG.hasVerifiedPhone && (
                    <p className="inline-flex items-center gap-1.5 text-[#111827] font-medium">
                      <Phone className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                      {WORKSHOP_CONFIG.phone}
                    </p>
                  )}
                  <p className="text-[#64748B] block">
                    <a
                      href={`mailto:${WORKSHOP_CONFIG.email}`}
                      className="hover:text-[#0F172A] underline"
                    >
                      {WORKSHOP_CONFIG.email}
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#0F172A]">GPS Coordinates</span>
                <span className="font-mono text-[#64748B]">
                  {WORKSHOP_CONFIG.geo.latitude.toFixed(4)}, {WORKSHOP_CONFIG.geo.longitude.toFixed(4)}
                </span>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                Situated along Prayagraj–Pratapgarh Road in Shantipuram, Phaphamau with customer
                parking and hydraulic service bays.
              </p>
            </div>
          </div>

          {/* Right: Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <div className="border-b border-[#E2E8F0] pb-4 mb-6">
                <h2 className="font-heading text-xl font-bold text-[#0F172A]">
                  Send an Inquiry
                </h2>
                <p className="text-xs text-[#64748B] mt-1">
                  Share your vehicle details and service question for our workshop supervisor.
                </p>
              </div>

              {submitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="p-6 rounded-md bg-emerald-50 border border-emerald-200 space-y-3 text-xs"
                >
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    Inquiry Recorded
                  </div>
                  <p className="text-emerald-900 leading-relaxed">
                    Thank you, {formData.name}. Your inquiry has been noted for{' '}
                    <span className="font-mono font-semibold">{formData.phone}</span>. For
                    immediate bay scheduling, you can also submit an online service booking.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button href="/book" variant="accent" size="sm">
                      Book a Service
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({
                          name: '',
                          phone: '',
                          email: '',
                          carModel: '',
                          message: '',
                        });
                      }}
                    >
                      Send Another Inquiry
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contact-name">Full Name *</Label>
                      <Input
                        id="contact-name"
                        name="name"
                        autoComplete="name"
                        required
                        placeholder="e.g. Rajesh Verma"
                        value={formData.name}
                        onChange={(e) => {
                          setFormData({ ...formData, name: e.target.value });
                          if (errors.name) setErrors({ ...errors, name: '' });
                        }}
                        error={errors.name}
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact-phone">Mobile Number *</Label>
                      <Input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        placeholder="10-digit mobile number"
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData({ ...formData, phone: e.target.value });
                          if (errors.phone) setErrors({ ...errors, phone: '' });
                        }}
                        error={errors.phone}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contact-email">Email Address (Optional)</Label>
                      <Input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact-car">Car Make &amp; Model</Label>
                      <Input
                        id="contact-car"
                        name="carModel"
                        placeholder="e.g. Hyundai Creta 2022"
                        value={formData.carModel}
                        onChange={(e) => setFormData({ ...formData, carModel: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="contact-message">Message / Issue Description *</Label>
                    <Textarea
                      id="contact-message"
                      name="message"
                      required
                      placeholder="Describe warning lights, noises, or the service you need..."
                      rows={4}
                      value={formData.message}
                      onChange={(e) => {
                        setFormData({ ...formData, message: e.target.value });
                        if (errors.message) setErrors({ ...errors, message: '' });
                      }}
                      error={errors.message}
                    />
                  </div>

                  <div className="pt-2">
                    <Button type="submit" variant="accent" size="md">
                      <Send className="w-4 h-4" aria-hidden="true" />
                      Submit Inquiry
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
