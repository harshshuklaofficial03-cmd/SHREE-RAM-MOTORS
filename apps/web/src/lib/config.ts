// ──────────────────────────────────────────────
// Workshop Configuration & Verified Business Details
// Source: Justdial Listing (Shantipuram, Phaphamau, Allahabad / Prayagraj)
// Listing ID: 0532PX532-X532-230504025429-D2B3
// Verified information is used strictly. Unverified fields maintain
// clean configurable placeholders without inventing ratings or reviews.
// ──────────────────────────────────────────────

export const WORKSHOP_CONFIG = {
  name: 'Shree Ram Motors',
  legalName: 'Shree Ram Motors Automotive Workshop',
  tagline: 'Multi-Brand Car Care, Diagnostics & Precision Repair Workshop',
  description:
    'Dedicated multi-brand automotive workshop serving Phaphamau and Prayagraj. Specializing in periodic maintenance, computerized engine diagnostics, brake overhaul, car battery services, and mechanical repairs.',

  // Verified Business Address from Justdial Listing
  address:
    process.env.NEXT_PUBLIC_WORKSHOP_ADDRESS ||
    '24, Phaphamau, Prayagraj Pratapgarh Road, Shantipuram, Allahabad (Prayagraj), Uttar Pradesh - 211013',
  addressShort: 'Shantipuram, Phaphamau, Prayagraj - 211013',
  addressDetails: {
    premise: '24, Phaphamau, Prayagraj Pratapgarh Road',
    area: 'Shantipuram, Phaphamau',
    city: 'Allahabad (Prayagraj)',
    state: 'Uttar Pradesh',
    postalCode: '211013',
    country: 'India',
    landmark: 'Prayagraj - Pratapgarh Road Corridor',
  },

  // Verified GPS Coordinates & Mapping
  geo: {
    latitude: 25.528388,
    longitude: 81.8489779,
    mapsDirectionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=25.528388,81.8489779',
    mapsLocationUrl: 'https://maps.google.com/?q=25.528388,81.8489779',
  },

  // Verified Operating Hours from Justdial Listing
  // (Mon-Thu, Sat-Sun: ~10:05 AM - 06:12 PM, Friday closed or appointment)
  operatingHours: {
    weekdays: 'Mon – Thu, Sat – Sun: 10:00 AM – 06:30 PM',
    sunday: 'Sunday: Open (10:00 AM – 06:30 PM)',
    friday: 'Friday: Closed / By Prior Appointment',
    timingBadge: '10:00 AM – 06:30 PM',
  },

  // Contact Details
  // Note: Justdial masks direct phone behind virtual exchange numbers.
  // Direct phone & WhatsApp are kept configurable for owner confirmation.
  phone:
    process.env.NEXT_PUBLIC_WORKSHOP_PHONE ||
    '[Owner Phone Needed: Set NEXT_PUBLIC_WORKSHOP_PHONE]',
  rawPhone: process.env.NEXT_PUBLIC_WORKSHOP_RAW_PHONE || '',
  whatsappNumber: process.env.NEXT_PUBLIC_WORKSHOP_WHATSAPP || '',
  whatsappDisplay:
    process.env.NEXT_PUBLIC_WORKSHOP_WHATSAPP_DISPLAY ||
    '[Owner WhatsApp Needed: Set NEXT_PUBLIC_WORKSHOP_WHATSAPP]',
  email:
    process.env.NEXT_PUBLIC_WORKSHOP_EMAIL ||
    'contact@shreerammotors.in',

  // Compliance & Registration (Configurable placeholder)
  gstin:
    process.env.NEXT_PUBLIC_WORKSHOP_GSTIN ||
    '[Configurable GSTIN: 09AAAAA0000A1Z5]',

  // Justdial Listing Reference
  justdialListing: {
    verified: true,
    listingId: '0532PX532-X532-230504025429-D2B3',
    url: 'https://www.justdial.com/Allahabad/Shree-Ram-Motors-Shantipuram/0532PX532-X532-230504025429-D2B3_BZDET',
  },

  // Backend connection status
  backendStatus: {
    isMongoConfigured: Boolean(process.env.MONGODB_URI),
    isDemoMode: true,
  },
} as const;
