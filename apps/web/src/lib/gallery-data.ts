// ──────────────────────────────────────────────
// Gallery Visual Data & Service Imagery Reference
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
      'https://images.unsplash.com/photo-1613214149922-f1809c99b414?auto=format&fit=crop&w=1000&q=80',
    alt: 'Hydraulic vehicle lift raising a car for underbody chassis inspection',
    caption:
      'Hydraulic lifting bay providing full underbody access for exhaust, brake line, and suspension inspections.',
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
    alt: 'Computerized diagnostic scanner connected to vehicle OBD-II port',
    caption:
      'Diagnostic scanning tool reading ECU fault codes, sensor telemetry, and fuel trim behavior.',
    isOwnerSupplied: false,
    serviceId: 'srv-diag-02',
  },
  {
    id: 'gal-per-03',
    title: 'Synthetic Engine Oil & Filter Service',
    category: 'periodic',
    categoryLabel: 'Periodic Service',
    imageUrl:
      'https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=800&q=80',
    alt: 'Technician performing engine oil change with OEM grade filter',
    caption:
      'Scheduled maintenance using synthetic engine oil, genuine filter replacement, and fluid top-up.',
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
      'Brake maintenance covering rotor runout measurement, caliper pin lubrication, and pad replacement.',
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
    alt: '12V battery and terminal connection load testing',
    caption:
      'Digital battery load testing for cold cranking amperes, alternator output, and terminal integrity.',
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
    alt: 'Alloy wheel undergoing computerized wheel balancing',
    caption:
      'Dynamic wheel balancing and tyre rotation to prevent steering vibration and uneven tread wear.',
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
    alt: 'Front suspension struts and steering assembly check',
    caption:
      'Inspection and replacement of struts, lower control arm bushings, tie rod ends, and stabilizer links.',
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
    alt: 'Automotive radiator and air conditioning condenser inspection',
    caption:
      'AC condenser fin cleaning, refrigerant pressure verification, and evaporator sanitization.',
    isOwnerSupplied: false,
    serviceId: 'srv-ac-06',
  },
];
