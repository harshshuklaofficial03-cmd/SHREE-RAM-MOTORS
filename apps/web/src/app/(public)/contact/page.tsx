'use client';

import * as React from 'react';
import { WORKSHOP_CONFIG } from '@/lib/config';
import { MapPin, Phone, Clock, MessageCircle, Send, CheckCircle2, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Label } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function ContactPage() {
  const [formData, setFormData] = React.useState({
    name: '',
    phone: '',
    email: '',
    carModel: '',
    message: '',
  });

  const [submitted, setSubmitted] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(false);
    setSubmitted(true);
  };

  return (
    <div className="flex flex-col">
      {/* ── HEADER BANNER ─────────────────────────────────── */}
      <section className="bg-gradient-to-r from-[#0C122A] via-[#162240] to-[#1B2A4A] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E8701A] block mb-2">
              Connect With Us
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
              Contact Shree Ram Motors
            </h1>
            <p className="text-sm text-slate-300 mt-3 leading-relaxed">
              Have questions about your vehicle, an upcoming service, or an estimate? Our workshop
              management is here to assist you.
            </p>
          </div>
        </div>
      </section>

      {/* ── MAIN CONTACT SECTION ───────────────────────────── */}
      <section className="py-16 bg-[#F8F9FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left: Contact Info & Configurable Details */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <Badge variant="orange" className="text-xs mb-2">
                  Workshop Headquarters
                </Badge>
                <h2 className="text-2xl font-black text-[#1B2A4A]">Direct Workshop Channels</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Connect directly with our service supervisor or walk into our facility.
                </p>
              </div>

              {/* Cards for Address, Phone, Hours */}
              <div className="space-y-4 text-xs">
                {/* Address Card */}
                <Card className="p-5 border-slate-200">
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-lg bg-orange-100 text-[#E8701A] flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 text-sm">Verified Workshop Location</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded">
                          Verified Listing
                        </span>
                      </div>
                      <p className="text-slate-700 text-xs leading-relaxed font-medium">
                        {WORKSHOP_CONFIG.address}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Landmark: {WORKSHOP_CONFIG.addressDetails.landmark}
                      </p>
                      <div className="pt-1.5">
                        <a
                          href={WORKSHOP_CONFIG.geo.mapsDirectionsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E8701A] hover:underline"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          Open Directions in Google Maps &rarr;
                        </a>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Phone Card */}
                <Card className="p-5 border-slate-200">
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-lg bg-blue-100 text-[#1B2A4A] flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 text-sm">Telephone & Mobile</span>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">
                          Owner Confirmation
                        </span>
                      </div>
                      <p className="text-slate-800 font-mono text-sm font-semibold">
                        {WORKSHOP_CONFIG.phone}
                      </p>
                      <p className="text-slate-400 text-[11px]">
                        Available during active workshop hours (10:00 AM – 06:30 PM)
                      </p>
                    </div>
                  </div>
                </Card>

                {/* Operating Hours Card */}
                <Card className="p-5 border-slate-200">
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <span className="font-bold text-slate-800 text-sm block">Verified Service Hours</span>
                      <p className="text-slate-700 font-medium text-xs">
                        {WORKSHOP_CONFIG.operatingHours.weekdays}
                      </p>
                      <p className="text-amber-700 text-[11px] font-medium">
                        {WORKSHOP_CONFIG.operatingHours.friday}
                      </p>
                    </div>
                  </div>
                </Card>

                {/* WhatsApp Quick Link */}
                <Card className="p-5 border-emerald-200 bg-emerald-50/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <MessageCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 text-sm block">
                          Instant WhatsApp Inquiry
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Send vehicle photos, dash warning videos & questions
                        </span>
                      </div>
                    </div>
                    <a
                      href={`https://wa.me/${WORKSHOP_CONFIG.whatsappNumber}?text=Hi%20Shree%20Ram%20Motors,%20I%20have%20an%20inquiry%20regarding%20car%20service`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0"
                    >
                      Chat Now
                    </a>
                  </div>
                </Card>
              </div>

              {/* Map Coordinates & Directions Card */}
              <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Navigation className="w-5 h-5 text-[#E8701A]" />
                    <span className="text-sm font-bold text-[#1B2A4A]">
                      GPS Workshop Coordinates
                    </span>
                  </div>
                  <span className="text-[11px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    {WORKSHOP_CONFIG.geo.latitude.toFixed(4)}, {WORKSHOP_CONFIG.geo.longitude.toFixed(4)}
                  </span>
                </div>

                <div className="relative h-44 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex flex-col items-center justify-center text-center p-4">
                  <MapPin className="w-8 h-8 text-[#E8701A] mb-1.5 animate-bounce" />
                  <p className="text-xs font-bold text-slate-800">
                    Shree Ram Motors — Shantipuram Bay
                  </p>
                  <p className="text-[11px] text-slate-500 max-w-xs mt-0.5">
                    Prayagraj - Pratapgarh Road, Phaphamau, Uttar Pradesh 211013
                  </p>
                  <a
                    href={WORKSHOP_CONFIG.geo.mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B2A4A] hover:bg-[#0C122A] text-white text-xs font-semibold transition-colors"
                  >
                    Open Live Navigation
                    <Navigation className="w-3 h-3 text-[#E8701A]" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right: Interactive Inquiry Form */}
            <div className="lg:col-span-7">
              <Card className="p-6 sm:p-8 border-slate-200 shadow-sm">
                <div className="border-b border-slate-100 pb-4 mb-6">
                  <h3 className="text-xl font-bold text-[#1B2A4A]">Send Us a Message</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Leave your inquiry and our service supervisor will get back to you promptly.
                  </p>
                </div>

                {submitted ? (
                  <div className="p-8 text-center space-y-3 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h4 className="text-base font-bold text-emerald-900">Inquiry Received</h4>
                    <p className="text-xs text-emerald-700 max-w-sm mx-auto">
                      Thank you, {formData.name || 'valued customer'}. Our workshop manager has
                      received your message and will reach out to you shortly at{' '}
                      {formData.phone || 'your phone number'}.
                    </p>
                    <div className="pt-2">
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
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="contact-name">Your Full Name *</Label>
                        <Input
                          id="contact-name"
                          required
                          placeholder="e.g. Rahul Sharma"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="contact-phone">Phone Number (10 digits) *</Label>
                        <Input
                          id="contact-phone"
                          type="tel"
                          required
                          placeholder="e.g. 98112 34567"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="contact-email">Email Address (Optional)</Label>
                        <Input
                          id="contact-email"
                          type="email"
                          placeholder="name@example.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="contact-car">Car Make & Model</Label>
                        <Input
                          id="contact-car"
                          placeholder="e.g. Hyundai Creta 2022 Petrol"
                          value={formData.carModel}
                          onChange={(e) => setFormData({ ...formData, carModel: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="contact-message">How can our workshop help you? *</Label>
                      <Textarea
                        id="contact-message"
                        required
                        placeholder="Describe any issues, unusual sounds, warning lights, or requested services..."
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      />
                    </div>

                    <div className="pt-2">
                      <Button
                        type="submit"
                        variant="accent"
                        size="md"
                        isLoading={submitting}
                        className="w-full sm:w-auto"
                      >
                        <Send className="w-4 h-4 mr-2" />
                        Submit Workshop Inquiry
                      </Button>
                    </div>
                  </form>
                )}
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
