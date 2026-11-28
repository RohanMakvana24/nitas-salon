import { BUSINESS_INFO } from './barbershopData';

export type CeremonyCategory =
  | 'all'
  | 'wedding'
  | 'reception'
  | 'sangeet'
  | 'haldi'
  | 'mehndi';

export type PieceGroupKey = 'makeup' | 'hair' | 'draping' | 'nails';

export interface BridalPiece {
  id: string;
  group: PieceGroupKey;
  name: string;
  detail: string;
  price: number;
}

export interface BridalHotspot {
  group: PieceGroupKey;
  x: number;
  y: number;
}

export interface BridalAtelierLook {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<CeremonyCategory, 'all'>;
  occasion: string;
  duration: string;
  basePrice: number;
  image: string;
  /** Face crop vertical center % for avatar & filter thumbnails */
  facePosition: string;
  defaultMakeup: string;
  defaultHair: string;
  defaultDraping: string;
  pieces: BridalPiece[];
  hotspots: BridalHotspot[];
}

export interface LightingFilterOption {
  id: string;
  label: string;
  gradeFilter: string;
  tintBg: string;
}

export interface BridalAddonItem {
  id: string;
  name: string;
  note: string;
  price: number;
}

export const CEREMONY_CATEGORIES: { id: CeremonyCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'wedding', label: 'Phera' },
  { id: 'reception', label: 'Reception' },
  { id: 'sangeet', label: 'Sangeet' },
  { id: 'haldi', label: 'Haldi' },
  { id: 'mehndi', label: 'Mehndi' },
];

export const BRIDAL_ATELIER_LOOKS: BridalAtelierLook[] = [
  {
    id: 'royal-maroon-phera',
    name: 'Royal Maroon Phera',
    subtitle: 'Heritage Bridal',
    category: 'wedding',
    occasion: 'Wedding Phera & Hast Milap',
    duration: '150–180 mins',
    basePrice: 24500,
    image: '/assets/bridals/royal-maroon-bridal.webp',
    facePosition: '50% 8%',
    defaultMakeup: 'Airbrush Pro',
    defaultHair: 'Mogra Gajra Bun',
    defaultDraping: 'Double Gujarati Veil',
    pieces: [
      { id: 'rm-m1', group: 'makeup', name: 'HD Airbrush Bridal Base', detail: '16-hr sweat-proof luminous finish', price: 14500 },
      { id: 'rm-m2', group: 'makeup', name: 'Soft Kundan Eye Sculpt', detail: 'Mink lashes & rosewood lip', price: 3200 },
      { id: 'rm-h1', group: 'hair', name: 'Fresh Mogra Gajra Bun', detail: 'Maang tikka & passaa lock', price: 3800 },
      { id: 'rm-d1', group: 'draping', name: 'Double Dupatta Couture Pin', detail: 'Head veil + pleated lehenga fall', price: 2200 },
      { id: 'rm-n1', group: 'nails', name: 'Bridal Pearl Gel Nails', detail: 'Rose-gold chrome accent', price: 1800 },
    ],
    hotspots: [
      { group: 'makeup', x: 52, y: 11 },
      { group: 'hair', x: 41, y: 8 },
      { group: 'draping', x: 35, y: 34 },
      { group: 'nails', x: 56, y: 38 },
    ],
  },
  {
    id: 'emerald-velvet-reception',
    name: 'Emerald Reception',
    subtitle: 'Evening Couture',
    category: 'reception',
    occasion: 'Grand Reception & Cocktail',
    duration: '120–150 mins',
    basePrice: 18500,
    image: '/assets/bridals/reception-couture-blowout.webp',
    facePosition: '48% 8%',
    defaultMakeup: 'HD Bridal',
    defaultHair: 'Hollywood Waves',
    defaultDraping: 'Classic Shoulder Fall',
    pieces: [
      { id: 'er-m1', group: 'makeup', name: 'Velvet HD Reception Glam', detail: 'Flash-proof sculpted highlight', price: 11500 },
      { id: 'er-h1', group: 'hair', name: 'Glossy Hollywood Waves', detail: 'Volume blowout & tikka set', price: 3600 },
      { id: 'er-d1', group: 'draping', name: 'Sculpted Shoulder Pleat', detail: 'Emerald net precision pin', price: 1800 },
      { id: 'er-n1', group: 'nails', name: 'Champagne Shimmer Tips', detail: 'Soft almond gel overlay', price: 1600 },
    ],
    hotspots: [
      { group: 'makeup', x: 49, y: 10 },
      { group: 'hair', x: 38, y: 14 },
      { group: 'draping', x: 64, y: 32 },
      { group: 'nails', x: 51, y: 44 },
    ],
  },
  {
    id: 'sangeet-caramel-glam',
    name: 'Sangeet Caramel',
    subtitle: 'Shimmer Night',
    category: 'sangeet',
    occasion: 'Sangeet & Dance Night',
    duration: '90–120 mins',
    basePrice: 14500,
    image: '/assets/bridals/sangeet-caramel-glam.webp',
    facePosition: '47% 8%',
    defaultMakeup: 'Soft Glam',
    defaultHair: 'Hollywood Waves',
    defaultDraping: 'Belted Couture Drape',
    pieces: [
      { id: 'sc-m1', group: 'makeup', name: 'Bronze Shimmer Cut-Crease', detail: 'Dance-proof setting lock', price: 8900 },
      { id: 'sc-h1', group: 'hair', name: 'Side-Swept Caramel Waves', detail: 'Anti-frizz silk mist', price: 2900 },
      { id: 'sc-d1', group: 'draping', name: 'Free-Flow Dance Drape', detail: 'Hidden pin comfort secure', price: 1400 },
      { id: 'sc-n1', group: 'nails', name: 'Nude Glaze Gel Polish', detail: 'Mirror top coat', price: 1300 },
    ],
    hotspots: [
      { group: 'makeup', x: 46, y: 10 },
      { group: 'hair', x: 35, y: 16 },
      { group: 'draping', x: 62, y: 36 },
      { group: 'nails', x: 46, y: 42 },
    ],
  },
  {
    id: 'haldi-sunlit-dewy',
    name: 'Haldi Sunlit Dewy',
    subtitle: 'Daylight Glow',
    category: 'haldi',
    occasion: 'Morning Haldi & Pithi',
    duration: '60–90 mins',
    basePrice: 9500,
    image: '/assets/bridals/haldi-dewy-glow.webp',
    facePosition: '50% 8%',
    defaultMakeup: 'Glass Skin',
    defaultHair: 'Messy Floral Bun',
    defaultDraping: 'Light Pleat Drape',
    pieces: [
      { id: 'hd-m1', group: 'makeup', name: 'Glass-Skin Sunlit Base', detail: 'Water-resistant breathable tint', price: 5800 },
      { id: 'hd-h1', group: 'hair', name: 'Textured Floral High Bun', detail: 'Real baby-breath & jasmine', price: 2200 },
      { id: 'hd-d1', group: 'draping', name: 'Airy Net Dupatta Pin', detail: 'Easy shoulder movement', price: 1000 },
      { id: 'hd-n1', group: 'nails', name: 'Sheer Milk-Bath Mani', detail: 'Cuticle & rose oil polish', price: 1100 },
    ],
    hotspots: [
      { group: 'makeup', x: 51, y: 10 },
      { group: 'hair', x: 46, y: 6 },
      { group: 'draping', x: 64, y: 34 },
      { group: 'nails', x: 52, y: 43 },
    ],
  },
  {
    id: 'mehndi-floral-couture',
    name: 'Mehndi Couture',
    subtitle: 'Botanical Glam',
    category: 'mehndi',
    occasion: 'Mehndi & Sangeet Afternoon',
    duration: '90–120 mins',
    basePrice: 11500,
    image: '/assets/bridals/mehndi-nail-couture.webp',
    facePosition: '48% 8%',
    defaultMakeup: 'Soft Glam',
    defaultHair: 'Half-Up Crown Waves',
    defaultDraping: 'Classic Shoulder Fall',
    pieces: [
      { id: 'mc-m1', group: 'makeup', name: 'Rose-Dewy Botanical Glam', detail: 'Petal cheek & satin lip', price: 6800 },
      { id: 'mc-h1', group: 'hair', name: 'Half-Up Braided Crown', detail: 'Emerald tikka & soft curls', price: 2600 },
      { id: 'mc-d1', group: 'draping', name: 'Magenta Silk Wrist Drape', detail: 'Keeps mehndi hands free', price: 1200 },
      { id: 'mc-n1', group: 'nails', name: 'Bridal French Gel Extensions', detail: 'Custom floral foil detail', price: 2100 },
    ],
    hotspots: [
      { group: 'makeup', x: 48, y: 10 },
      { group: 'hair', x: 57, y: 12 },
      { group: 'draping', x: 62, y: 32 },
      { group: 'nails', x: 50, y: 44 },
    ],
  },
  {
    id: 'blush-rose-engagement',
    name: 'Blush Engagement',
    subtitle: 'Pastel Romance',
    category: 'reception',
    occasion: 'Ring Ceremony & Pre-Wedding',
    duration: '90–120 mins',
    basePrice: 13500,
    image: '/assets/bridals/engagement-sculpt.webp',
    facePosition: '50% 8%',
    defaultMakeup: 'Glass Skin',
    defaultHair: 'Hollywood Waves',
    defaultDraping: 'Belted Couture Drape',
    pieces: [
      { id: 'be-m1', group: 'makeup', name: 'Pastel Satin HD Finish', detail: 'Diamond-lit highlight & brow sculpt', price: 8200 },
      { id: 'be-h1', group: 'hair', name: 'Soft Sculpted Side Waves', detail: 'High-shine serum blowout', price: 2800 },
      { id: 'be-d1', group: 'draping', name: 'Sheer Pastel Veil Drape', detail: 'Invisible couture pinning', price: 1400 },
      { id: 'be-n1', group: 'nails', name: 'Blush Chrome Almond Nails', detail: 'Ring-shot ready finish', price: 1700 },
    ],
    hotspots: [
      { group: 'makeup', x: 50, y: 10 },
      { group: 'hair', x: 58, y: 14 },
      { group: 'draping', x: 35, y: 30 },
      { group: 'nails', x: 52, y: 38 },
    ],
  },
];

export const LIGHTING_FILTERS: LightingFilterOption[] = [
  {
    id: 'daylight',
    label: 'Atelier Daylight',
    gradeFilter: 'none',
    tintBg: 'transparent',
  },
  {
    id: 'mandap',
    label: 'Golden Mandap',
    gradeFilter: 'saturate(1.08) brightness(1.02) contrast(1.02)',
    tintBg: 'linear-gradient(180deg, rgba(185, 163, 106, 0.36), rgba(121, 84, 60, 0.22))',
  },
  {
    id: 'candle',
    label: 'Candlelight',
    gradeFilter: 'contrast(1.06) saturate(1.1) brightness(0.95)',
    tintBg: 'linear-gradient(180deg, rgba(224, 174, 104, 0.42), rgba(121, 84, 60, 0.34))',
  },
  {
    id: 'editorial',
    label: 'Royal Film',
    gradeFilter: 'contrast(0.94) saturate(0.88) brightness(1.04)',
    tintBg: 'linear-gradient(180deg, rgba(163, 172, 150, 0.28), rgba(57, 70, 56, 0.24))',
  },
  {
    id: 'twilight',
    label: 'Sangeet Dusk',
    gradeFilter: 'brightness(0.88) contrast(1.1) saturate(1.08)',
    tintBg: 'linear-gradient(180deg, rgba(57, 70, 56, 0.52), rgba(185, 163, 106, 0.28))',
  },
  {
    id: 'mono',
    label: 'Timeless Mono',
    gradeFilter: 'grayscale(1) contrast(1.12) brightness(1.03)',
    tintBg: 'transparent',
  },
];

export const MAKEUP_FINISH_OPTIONS = ['HD Bridal', 'Airbrush Pro', 'Glass Skin', 'Soft Glam'] as const;
export const HAIR_STYLE_OPTIONS = [
  'Mogra Gajra Bun',
  'Hollywood Waves',
  'Half-Up Crown Waves',
  'Messy Floral Bun',
  'Sleek Low Bun',
] as const;
export const DRAPING_OPTIONS = [
  'Double Gujarati Veil',
  'Classic Shoulder Fall',
  'Belted Couture Drape',
  'Light Pleat Drape',
] as const;

export const LIP_TONE_SWATCHES = [
  { id: 'crimson', label: 'Royal Crimson', hex: '#8F2633' },
  { id: 'rosewood', label: 'Rosewood Satin', hex: '#B56B6E' },
  { id: 'terracotta', label: 'Warm Terracotta', hex: '#A4654B' },
  { id: 'nude', label: 'Peony Nude', hex: '#C78E82' },
  { id: 'berry', label: 'Velvet Berry', hex: '#753349' },
];

export const BRIDAL_ADDONS: BridalAddonItem[] = [
  {
    id: 'trial-session',
    name: 'Pre-Wedding Makeup Trial',
    note: 'Full look preview & skin consultation at Nita’s Salon',
    price: 3500,
  },
  {
    id: 'gel-extensions',
    name: 'Bridal Gel Nail Extensions',
    note: 'Custom length, French / pearl chrome finish',
    price: 2200,
  },
  {
    id: 'fresh-florals',
    name: 'Fresh Mogra & Rose Florals',
    note: 'Curated real floral bun & kaleera prep',
    price: 1500,
  },
  {
    id: 'pre-pleating',
    name: 'Saree & Lehenga Pre-Pleating',
    note: 'Steam-pressed ready-to-wear iron folding',
    price: 1800,
  },
  {
    id: 'hydra-prep',
    name: 'Pre-Bridal 24K Hydra Glow Facial',
    note: 'Scheduled 3 days before wedding for glass skin',
    price: 4200,
  },
];

export const SAMPLE_BRIDES = [
  { name: 'Diya Patel', city: 'Rajkot, GJ', season: 'Winter Wedding' },
  { name: 'Aarohi Jadeja', city: 'Rajkot, GJ', season: 'Royal Phera' },
  { name: 'Meera Gohil', city: 'Jamnagar, GJ', season: 'Destination Bride' },
  { name: 'Kavya Mehta', city: 'Rajkot, GJ', season: 'Spring Bridal' },
  { name: 'Riya Shah', city: 'Ahmedabad, GJ', season: 'Sangeet & Phera' },
];

export interface BridalBookingPayload {
  brideName: string;
  weddingDate: string;
  venueMode: 'salon' | 'venue';
  phoneNote: string;
  look: BridalAtelierLook;
  makeupFinish: string;
  lipTone: string;
  hairStyle: string;
  drapingStyle: string;
  lightingLabel: string;
  glowPercent: number;
  selectedPieces: BridalPiece[];
  selectedAddons: BridalAddonItem[];
  familyMakeupCount: number;
  savedLookNames: string[];
  estimatedTotal: number;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function buildAtelierBookingWhatsAppUrl(payload: BridalBookingPayload): string {
  const lines = [
    "*NITA'S SALON — BRIDAL ATELIER BOOKING*",
    '━━━━━━━━━━━━━━━━━━━━━━',
    `Bride Name: ${payload.brideName.trim() || 'Bridal Guest'}`,
    `Wedding Date: ${payload.weddingDate || 'To be confirmed'}`,
    `Location: ${payload.venueMode === 'venue' ? 'On-Venue Bridal Suite Visit' : "At Nita's Salon, Rajkot"}`,
    payload.phoneNote.trim() ? `Contact / Notes: ${payload.phoneNote.trim()}` : '',
    '',
    `Selected Look: ${payload.look.name} (${payload.look.occasion})`,
    `Makeup Finish: ${payload.makeupFinish} · Lip: ${payload.lipTone}`,
    `Hairstyle: ${payload.hairStyle}`,
    `Draping: ${payload.drapingStyle}`,
    `Lighting & Glow: ${payload.lightingLabel} (${payload.glowPercent}% radiance)`,
    payload.selectedPieces.length
      ? `Rituals Included: ${payload.selectedPieces.map((p) => p.name).join(', ')}`
      : '',
    payload.selectedAddons.length
      ? `Add-ons: ${payload.selectedAddons.map((a) => a.name).join(', ')}`
      : '',
    payload.familyMakeupCount > 0
      ? `Family / Bridesmaid Glam: ${payload.familyMakeupCount} guest(s)`
      : '',
    payload.savedLookNames.length > 0
      ? `Saved Lookbook: ${payload.savedLookNames.join(' · ')}`
      : '',
    '━━━━━━━━━━━━━━━━━━━━━━',
    `Estimated Package Total: ${formatINR(payload.estimatedTotal)}`,
    "Hi Nita's Salon! Please confirm availability for my bridal booking & consultation.",
  ].filter(Boolean);

  return `${BUSINESS_INFO.bookingUrl}?text=${encodeURIComponent(lines.join('\n'))}`;
}
