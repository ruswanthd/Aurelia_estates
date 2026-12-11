export type PropertyCategory = 'All' | 'Coastal Villa' | 'Penthouse' | 'Himalayan Retreat';

export interface ProjectGalleryImage {
  id: number;
  projectId: string;
  imageUrl: string;
  caption: string;
  createdAt?: string;
}

export interface EnquiryRecord {
  id: number;
  referenceCode: string;
  name: string;
  email: string;
  phone: string;
  propertyInterestedIn: string;
  viewingMode: 'in-person' | 'virtual-3d';
  message: string;
  createdAt: string;
}

export interface PropertyItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<PropertyCategory, 'All'>;
  location: string;
  country: string;
  price: string;
  priceNumeric: number;
  status: 'Available' | 'Private Listing' | 'Architectural Trophy';
  beds: number;
  baths: number;
  areaSqFt: string;
  architect: string;
  year: string;
  image: string;
  coverImage?: string;
  description: string;
  highlights: string[];
  gallery?: ProjectGalleryImage[];
}

export interface HighlightZone {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  metricLabel: string;
  metricValue: string;
  cameraAzimuth: number;
  cameraElevation: number;
  focusY: number;
  pinPosition: [number, number, number];
}

export interface GalleryItem {
  id: string;
  title: string;
  location: string;
  category: string;
  image: string;
  aspect: string;
  spanClass: string;
  architecturalNote: string;
}

export interface GlobalOffice {
  city: string;
  region: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
}

export const PROPERTIES: PropertyItem[] = [
  {
    id: 'villa-solaris',
    title: 'Villa Solaris Cliffside',
    subtitle: 'Cantilevered Laterite & Arabian Sea Horizon',
    category: 'Coastal Villa',
    location: 'Vagator Ridge, Goa',
    country: 'India',
    price: '₹95 Cr',
    priceNumeric: 950000000,
    status: 'Architectural Trophy',
    beds: 7,
    baths: 9,
    areaSqFt: '12,400',
    architect: 'Atelier Deshmukh & Partners',
    year: '2026',
    image: 'images/villa-twilight.jpg',
    description:
      'Anchored into coastal basalt cliffs overlooking the Arabian Sea in North Goa, Villa Solaris pairs cantilevered travertine planes with double-height low-iron glass walls and a 32-meter horizon pool.',
    highlights: [
      '32m Cantilevered Saltwater Infinity Pool',
      'Private Sea Cove & Yacht Tender Access',
      'Subterranean 8-Car Climate-Controlled Vault',
      'Lutron HomeWorks Monsoon-Sealed Automation',
    ],
    gallery: [
      { id: 1, projectId: 'villa-solaris', imageUrl: 'images/villa-twilight.jpg', caption: 'Twilight Cliffside Elevation & Infinity Pool' },
      { id: 2, projectId: 'villa-solaris', imageUrl: 'images/solaris-sea-terrace.jpg', caption: 'Arabian Sea Sunset Pergola & Pool Deck' },
      { id: 3, projectId: 'villa-solaris', imageUrl: 'images/solaris-master-suite.jpg', caption: 'Oceanfront Travertine Master Bedroom Suite' },
    ],
  },
  {
    id: 'obsidian-crown-penthouse',
    title: 'The Obsidian Crown',
    subtitle: 'Triplex Sky Residence Overlooking Sea Link',
    category: 'Penthouse',
    location: 'Worli Sea Face, Mumbai',
    country: 'India',
    price: '₹165 Cr',
    priceNumeric: 1650000000,
    status: 'Private Listing',
    beds: 5,
    baths: 6,
    areaSqFt: '9,850',
    architect: 'Mehta & Sterling Studio',
    year: '2026',
    image: 'images/penthouse-living.jpg',
    description:
      'Spanning the top three levels above Worli Sea Face with unobstructed Bandra–Worli Sea Link panoramas, The Obsidian Crown showcases bookmatched dark marble, warm bronze coves, and a private sky loggia.',
    highlights: [
      '22-Foot Double-Height Great Salon',
      'Private Biometric Express Lift Lobby',
      '2,400 sq.ft. Heated Sky Deck & Fire Lounge',
      'Acoustic Triple-Laminated Monsoon Glazing',
    ],
    gallery: [
      { id: 4, projectId: 'obsidian-crown-penthouse', imageUrl: 'images/penthouse-living.jpg', caption: 'Double-Height Great Salon & Marble Hearth' },
      { id: 5, projectId: 'obsidian-crown-penthouse', imageUrl: 'images/obsidian-sky-deck.jpg', caption: 'Rooftop Heated Plunge Pool & Sea Link Skyline' },
      { id: 6, projectId: 'obsidian-crown-penthouse', imageUrl: 'images/obsidian-dining-bar.jpg', caption: 'Backlit Onyx Private Bar & Skyline Dining Room' },
    ],
  },
  {
    id: 'pavilion-aura',
    title: 'Pavilion Aura Sanctuary',
    subtitle: 'Burmese Teak Soffits & Mandwa Reflection Deck',
    category: 'Coastal Villa',
    location: 'Alibaug, Maharashtra',
    country: 'India',
    price: '₹78 Cr',
    priceNumeric: 780000000,
    status: 'Available',
    beds: 6,
    baths: 8,
    areaSqFt: '11,200',
    architect: 'Studio Kapadia',
    year: '2025',
    image: 'images/coastal-pavilion.jpg',
    description:
      'Just 20 minutes by private speedboat from Gateway of India, Pavilion Aura blends brushed brass mullions, Malabar teak soffits, and a sunken travertine fire court along Alibaug’s quiet coast.',
    highlights: [
      'Private Helipad & Mandwa Jetty Transfer',
      'Sunken Travertine Water-Court Lounge',
      'Bespoke Chef’s Atelier & Wine Cellar',
      'Integrated Solar-Reflective Brise-Soleil',
    ],
    gallery: [
      { id: 7, projectId: 'pavilion-aura', imageUrl: 'images/coastal-pavilion.jpg', caption: 'Oceanfront Reflection Deck at Golden Hour' },
      { id: 8, projectId: 'pavilion-aura', imageUrl: 'images/aura-courtyard.jpg', caption: 'Teak Colonnade & Basalt Water-Lily Courtyard' },
      { id: 9, projectId: 'pavilion-aura', imageUrl: 'images/aura-kitchen-atelier.jpg', caption: 'Sculptural Stone Chef’s Kitchen & Teak Atelier' },
    ],
  },
  {
    id: 'chalet-monolith',
    title: 'Chalet Monolith',
    subtitle: 'Charred Deodar Cedar & Heated Himalayan Spa',
    category: 'Himalayan Retreat',
    location: 'Mashobra, Shimla',
    country: 'India',
    price: '₹54 Cr',
    priceNumeric: 540000000,
    status: 'Available',
    beds: 6,
    baths: 7,
    areaSqFt: '8,900',
    architect: 'Bhatia & Oberoi Architects',
    year: '2026',
    image: 'images/alpine-retreat.jpg',
    description:
      'Elevated amid ancient deodar forests at 2,200 meters in Mashobra, Chalet Monolith blends charred Himalayan cedar, Himachal slate, and an outdoor steaming basalt hydro-spa facing snow peaks.',
    highlights: [
      'Panoramic Dhauladhar & Greater Himalaya Views',
      'Outdoor Geothermal Infinity Hydro-Spa',
      'Private Screening Room & Library Lounge',
      'Radiant Hydronic Stone Flooring Throughout',
    ],
    gallery: [
      { id: 10, projectId: 'chalet-monolith', imageUrl: 'images/alpine-retreat.jpg', caption: 'Blue-Hour Charred Cedar Chalet & Mountain Ridge' },
      { id: 11, projectId: 'chalet-monolith', imageUrl: 'images/monolith-hearth-lounge.jpg', caption: 'Double-Height Deodar Cedar & Slate Fireplace Salon' },
      { id: 12, projectId: 'chalet-monolith', imageUrl: 'images/monolith-cedar-spa.jpg', caption: 'Steaming Outdoor Basalt Hydro-Spa Deck' },
    ],
  },
  {
    id: 'atrium-residence-ix',
    title: 'Atrium Residence IX',
    subtitle: 'Sculptural Travertine Spiral & Skylight Estate',
    category: 'Penthouse',
    location: 'Lutyens’ Zone, New Delhi',
    country: 'India',
    price: '₹120 Cr',
    priceNumeric: 1200000000,
    status: 'Private Listing',
    beds: 4,
    baths: 5,
    areaSqFt: '7,600',
    architect: 'Rao & Khanna Collective',
    year: '2025',
    image: 'images/sculptural-atrium.jpg',
    description:
      'An architectural jewel box in New Delhi’s heritage green enclave centered around a hand-carved helical travertine staircase bathed in natural zenithal skylight and warm bronze illumination.',
    highlights: [
      'Hand-Carved Helical Travertine Stair',
      'Retractable Acoustic Glass Skylight',
      'Museum-Grade HEPA Air & Art Security',
      '24-Hour White-Glove Estate Concierge',
    ],
    gallery: [
      { id: 13, projectId: 'atrium-residence-ix', imageUrl: 'images/sculptural-atrium.jpg', caption: 'Zenithal Skylight & Helical Travertine Stair' },
      { id: 14, projectId: 'atrium-residence-ix', imageUrl: 'images/atrium-library-study.jpg', caption: 'Modernist Walnut Library & Art Plinth Gallery' },
      { id: 15, projectId: 'atrium-residence-ix', imageUrl: 'images/atrium-garden-loggia.jpg', caption: 'Lutyens Sandstone Veranda & Reflection Channel' },
    ],
  },
  {
    id: 'basalt-wellness-estate',
    title: 'The Basalt Sanctuary',
    subtitle: 'Subterranean Thermal Spa & Ridge Compound',
    category: 'Himalayan Retreat',
    location: 'Mussoorie Ridge, Uttarakhand',
    country: 'India',
    price: '₹88 Cr',
    priceNumeric: 880000000,
    status: 'Architectural Trophy',
    beds: 7,
    baths: 9,
    areaSqFt: '13,800',
    architect: 'Studio Garhwal',
    year: '2026',
    image: 'images/wellness-sanctuary.jpg',
    description:
      'Set above the Doon Valley mist line, this private mountain sanctuary features a carved dark basalt thermal wellness pavilion, 25-meter heated indoor lap pool, cedar sauna, and private orchard.',
    highlights: [
      'Carved Basalt 25m Indoor Thermal Pool',
      'Private Mountain Helipad & Tea Pavilion',
      'Ayurvedic Hammam & Sound Bath Suite',
      'Terraced Pine Reserve & Guest Villa',
    ],
    gallery: [
      { id: 16, projectId: 'basalt-wellness-estate', imageUrl: 'images/wellness-sanctuary.jpg', caption: '25m Carved Basalt Indoor Thermal Lap Pool' },
      { id: 17, projectId: 'basalt-wellness-estate', imageUrl: 'images/basalt-mountain-facade.jpg', caption: 'Misty Himalayan Ridge Glass & Basalt Facade' },
      { id: 18, projectId: 'basalt-wellness-estate', imageUrl: 'images/basalt-ayurvedic-suite.jpg', caption: 'Private Stone Soaking Tub & Fern Rain Courtyard' },
    ],
  },
];

export const HIGHLIGHT_ZONES: HighlightZone[] = [
  {
    id: 'sky-pavilion',
    code: '01',
    title: 'Cantilevered Sky Pavilion',
    subtitle: 'Post-Tensioned Travertine Roof Deck',
    description:
      'Engineered 9-meter column-free cantilevers frame unobstructed 270° horizon sightlines while concealing photovoltaic glass membranes and monsoon rainwater harvesting channels.',
    metricLabel: 'Clear Span',
    metricValue: '9.4 Meters',
    cameraAzimuth: 0.72,
    cameraElevation: 0.55,
    focusY: 1.5,
    pinPosition: [1.4, 2.35, 0.8],
  },
  {
    id: 'curtain-glazing',
    code: '02',
    title: 'Acoustic Panoramic Glazing',
    subtitle: 'Triple-Laminated Low-Iron Glass',
    description:
      'Floor-to-ceiling structural glass panels eliminate visual mullions and reduce exterior urban and coastal sound by 48 dB while blocking 99% of tropical UV radiation.',
    metricLabel: 'Acoustic Isolation',
    metricValue: '48 dB STC',
    cameraAzimuth: 0.25,
    cameraElevation: 0.35,
    focusY: 0.9,
    pinPosition: [-1.5, 1.35, 1.45],
  },
  {
    id: 'infinity-horizon',
    code: '03',
    title: 'Zero-Edge Infinity Basin',
    subtitle: 'Mineral Saltwater Thermal Mirror',
    description:
      'An architectural reflection water plane engineered with silent perimeter slot-drains, integrated underwater warm LED fiber optics, and year-round temperature control.',
    metricLabel: 'Basin Length',
    metricValue: '32 Meters',
    cameraAzimuth: -0.55,
    cameraElevation: 0.42,
    focusY: 0.2,
    pinPosition: [1.85, 0.3, 2.1],
  },
  {
    id: 'biometric-core',
    code: '04',
    title: 'Biometric Sanctuary Core',
    subtitle: 'Private Vault & HEPA-14 Air Mesh',
    description:
      'Millimeter-wave presence sensors adjust circadian lighting, motorized shading, and HEPA-14 hospital-grade air purification (AQI < 10) automatically per resident profile.',
    metricLabel: 'Air Purity',
    metricValue: '99.97% HEPA',
    cameraAzimuth: 1.45,
    cameraElevation: 0.48,
    focusY: 0.8,
    pinPosition: [0.1, 1.15, -1.3],
  },
  {
    id: 'thermal-spa',
    code: '05',
    title: 'Subterranean Wellness Level',
    subtitle: 'Basalt Thermal & Hydrotherapy Suite',
    description:
      'Carved beneath the main plinth, the wellness level houses vitality plunge pools, Himalayan rock-salt steam chambers, and private circadian recovery lounges.',
    metricLabel: 'Spa Footprint',
    metricValue: '2,800 Sq.Ft.',
    cameraAzimuth: -1.35,
    cameraElevation: 0.32,
    focusY: -0.2,
    pinPosition: [-1.8, 0.35, -0.8],
  },
  {
    id: 'private-helipad',
    code: '06',
    title: 'Private Arrival & Auto Vault',
    subtitle: 'Sub-Grade Gallery & Express Lift',
    description:
      'Discreet subterranean motor court with turntable display bays, high-speed EV architecture, and direct biometric lift access into the private foyer.',
    metricLabel: 'Gallery Capacity',
    metricValue: '8 Vehicles',
    cameraAzimuth: 2.35,
    cameraElevation: 0.52,
    focusY: 0.4,
    pinPosition: [-0.8, 2.05, -0.9],
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Arabian Sea Sunset Pergola',
    location: 'Vagator Ridge, Goa',
    category: 'Coastal Terrace',
    image: 'images/solaris-sea-terrace.jpg',
    aspect: '16:9',
    spanClass: 'md:col-span-7 md:row-span-2',
    architecturalNote: 'Weathered Burmese teak pergola and travertine horizon deck overlooking the sea.',
  },
  {
    id: 'gal-2',
    title: 'Rooftop Sky Plunge & Bridge View',
    location: 'Worli Sea Face, Mumbai',
    category: 'Sky Penthouse',
    image: 'images/obsidian-sky-deck.jpg',
    aspect: '16:9',
    spanClass: 'md:col-span-5',
    architecturalNote: 'Heated rooftop plunge pool and sunken fire lounge above the Mumbai coast.',
  },
  {
    id: 'gal-3',
    title: 'Basalt Water-Lily Courtyard',
    location: 'Alibaug, Maharashtra',
    category: 'Courtyard Architecture',
    image: 'images/aura-courtyard.jpg',
    aspect: '4:3',
    spanClass: 'md:col-span-5',
    architecturalNote: 'Oiled teak colonnades framing a serene tropical reflection court at golden hour.',
  },
  {
    id: 'gal-4',
    title: 'Modernist Walnut Library Salon',
    location: 'Lutyens’ Zone, New Delhi',
    category: 'Private Study',
    image: 'images/atrium-library-study.jpg',
    aspect: '4:3',
    spanClass: 'md:col-span-4',
    architecturalNote: 'Bronze-inlaid walnut shelving and honed travertine art plinths.',
  },
  {
    id: 'gal-5',
    title: 'Deodar Cedar Fireplace Great Room',
    location: 'Mashobra, Himachal Pradesh',
    category: 'Himalayan Living',
    image: 'images/monolith-hearth-lounge.jpg',
    aspect: '4:3',
    spanClass: 'md:col-span-4',
    architecturalNote: 'Monumental dark slate hearth overlooking snow-dusted Himalayan peaks.',
  },
  {
    id: 'gal-6',
    title: 'Private Fern-Court Spa Suite',
    location: 'Mussoorie Ridge, Uttarakhand',
    category: 'Wellness Sanctuary',
    image: 'images/basalt-ayurvedic-suite.jpg',
    aspect: '4:3',
    spanClass: 'md:col-span-4',
    architecturalNote: 'Sunken dark basalt soaking tub opening onto a misty courtyard.',
  },
];

export const GLOBAL_OFFICES: GlobalOffice[] = [
  {
    city: 'Mumbai',
    region: 'Western Flagship',
    address: 'Worli Sea Face, Dr. Annie Besant Rd, Mumbai 400018',
    phone: '+91 22 6840 9200',
    email: 'mumbai@aureliaestates.in',
    hours: 'Mon – Sat · 09:30 – 19:30 IST',
  },
  {
    city: 'New Delhi',
    region: 'Capital Private Office',
    address: 'Amrita Shergill Marg, Lutyens’ Delhi, New Delhi 110003',
    phone: '+91 11 4920 7700',
    email: 'delhi@aureliaestates.in',
    hours: 'Mon – Sat · 09:30 – 19:00 IST',
  },
  {
    city: 'Bengaluru',
    region: 'Southern Atelier',
    address: 'Lavelle Road, Shanthala Nagar, Bengaluru 560001',
    phone: '+91 80 4512 8800',
    email: 'bengaluru@aureliaestates.in',
    hours: 'Mon – Sat · 09:30 – 19:00 IST',
  },
];
