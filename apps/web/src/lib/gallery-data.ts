// ──────────────────────────────────────────────
// Gallery Visual Data & Service Imagery Reference
// Respects copyright compliance: Uses licensed automotive benchmark imagery
// with clear transparency labeling. Real owner photos can be dropped into
// /apps/web/public/images/gallery/ without changing UI structure.
// ──────────────────────────────────────────────

export interface GalleryItem {
  id: string;
  title: string;
  category: 'bays' | 'periodic' | 'diagnostics' | 'brakes' | 'battery' | 'tyres';
  categoryLabel: string;
  imageUrl: string;
  alt: string;
  caption: string;
  isOwnerSupplied: boolean;
  serviceId?: string;
}

export const GALLERY_CATEGORIES = [
  { id: 'all', label: 'All Photos' },
  { id: 'bays', label: 'Workshop Bays' },
  { id: 'periodic', label: 'Periodic Service' },
  { id: 'diagnostics', label: 'ECU Diagnostics' },
  { id: 'brakes', label: 'Brakes & Suspension' },
  { id: 'battery', label: 'Battery & Electrical' },
  { id: 'tyres', label: 'Tyre & Alignment' },
] as const;

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-bay-01',
    title: 'Hydraulic Multi-Pillar Vehicle Lift',
    category: 'bays',
    categoryLabel: 'Workshop Bays',
    imageUrl:
      'https://images.unsplash.com/photo-1613214149922-f1809c99b414?auto=format&fit=crop&w=800&q=80',
    alt: 'Hydraulic vehicle lift in an automotive workshop lifting a car for underbody chassis inspection',
    caption:
      'Heavy-duty hydraulic lifting bay allowing unobstructed access for underbody inspection, exhaust checks, and suspension servicing.',
    isOwnerSupplied: false,
    serviceId: 'srv-gen-01',
  },
  {
    id: 'gal-diag-02',
    title: 'Computerized ECU Fault Code Scanner',
    category: 'diagnostics',
    categoryLabel: 'ECU Diagnostics',
    imageUrl:
      'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=800&q=80',
    alt: 'Automotive computerized diagnostic scanner interfacing with engine control unit OBD-II port',
    caption:
      'Diagnostic scanning tool interrogating vehicle control units for active fault codes, sensor live data, and fuel trim analysis.',
    isOwnerSupplied: false,
    serviceId: 'srv-diag-02',
  },
  {
    id: 'gal-per-03',
    title: 'Precision Synthetic Oil & Filter Service',
    category: 'periodic',
    categoryLabel: 'Periodic Service',
    imageUrl:
      'https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=800&q=80',
    alt: 'Automotive technician performing engine oil change with genuine OEM grade oil filter',
    caption:
      'Scheduled maintenance with high-grade synthetic engine oil, genuine oil filter renewal, and fluid top-up.',
    isOwnerSupplied: false,
    serviceId: 'srv-gen-01',
  },
  {
    id: 'gal-brk-04',
    title: 'Disc Rotor & Brake Caliper Service',
    category: 'brakes',
    categoryLabel: 'Brakes & Suspension',
    imageUrl:
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=80',
    alt: 'Disc brake rotor and caliper assembly inspection on a vehicle wheel hub',
    caption:
      'Brake safety maintenance including disc rotor runout measurement, caliper pin greasing, and ceramic pad installation.',
    isOwnerSupplied: false,
    serviceId: 'srv-brk-03',
  },
  {
    id: 'gal-bat-05',
    title: 'Battery Health & Cranking Voltage Test',
    category: 'battery',
    categoryLabel: 'Battery & Electrical',
    imageUrl:
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80',
    alt: 'Car 12V battery and terminal connection testing with digital multimeter diagnostic tool',
    caption:
      'Digital battery load test measuring cold cranking amperes (CCA), alternator output voltage, and terminal corrosion treatment.',
    isOwnerSupplied: false,
    serviceId: 'srv-bat-04',
  },
  {
    id: 'gal-tyre-06',
    title: 'Wheel Balancing & Tyre Service Bay',
    category: 'tyres',
    categoryLabel: 'Tyre & Alignment',
    imageUrl:
      'https://images.unsplash.com/photo-1578844251758-2f71da64c96f?auto=format&fit=crop&w=800&q=80',
    alt: 'Car alloy wheel undergoing digital wheel balancing and tyre rotation',
    caption:
      'Dynamic computerized wheel balancing and alignment check to eliminate high-speed steering vibration and prevent uneven tyre wear.',
    isOwnerSupplied: false,
    serviceId: 'srv-rep-05',
  },
  {
    id: 'gal-rep-07',
    title: 'Suspension & Steering Rack Assembly',
    category: 'brakes',
    categoryLabel: 'Brakes & Suspension',
    imageUrl:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
    alt: 'Automotive technician checking front suspension struts, bushes, and steering tie rods',
    caption:
      'Inspection and replacement of McPherson struts, lower control arm bushings, tie rod ends, and stabilizer links.',
    isOwnerSupplied: false,
    serviceId: 'srv-rep-05',
  },
  {
    id: 'gal-ac-08',
    title: 'AC Condenser & Cabin Climate Inspection',
    category: 'periodic',
    categoryLabel: 'Periodic Service',
    imageUrl:
      'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=800&q=80',
    alt: 'Car front radiator and air conditioning condenser fins undergoing thorough cleaning',
    caption:
      'Air conditioning condenser fin cleaning, refrigerant pressure test, and antibacterial evaporator sanitization.',
    isOwnerSupplied: false,
    serviceId: 'srv-ac-06',
  },
];
