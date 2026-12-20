import {
  getResolvedPackagePrice,
  isPromotionalPricingActive,
  type PackageId,
} from './pricingConfig';

export interface PortfolioItem {
  id: string;
  title: string;
  client: string;
  locationId: string;
  locationName: string;
  category: 'couples' | 'portraits';
  categoryLabel: string;
  image: string;
  fullResImage?: string;
  gear: string;
  settings: string;
  story: string;
}

export interface PackageItem {
  id: PackageId;
  name: string;
  tagline: string;
  price: number;
  originalPrice?: number;
  duration: string;
  partySize: string;
  locationsCount: number;
  editedPhotos: number;
  outfitChanges: number;
  features: string[];
  popular?: boolean;
}


export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  location: string;
  quote: string;
  rating: number;
  date: string;
  avatar: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  category: 'booking' | 'locations' | 'weather' | 'delivery';
}

export const PORTFOLIO_GALLERY: PortfolioItem[] = [
  {
    id: 'p1',
    title: 'Iconic DUMBO Cobblestone Perspective',
    client: 'David & Sarah',
    locationId: 'dumbo',
    locationName: 'DUMBO',
    category: 'couples',
    categoryLabel: 'Couples',
    image: '/images/dumbo1.webp',
    fullResImage: 'https://assets.superjeffc.com/apps/dumbo1.jpg',
    gear: 'Sony A7C II + FE 24-50mm f/2.8 G',
    settings: '1/1000s @ f/2.8, ISO 100',
    story: 'Framed between historic red-brick warehouse facades on Washington Street with the Manhattan Bridge tower centered behind.'
  },
  {
    id: 'p1_b',
    title: 'Autumn Golden Hour Promenade',
    client: 'David & Sarah',
    locationId: 'dumbo',
    locationName: 'Little Island',
    category: 'couples',
    categoryLabel: 'Couples',
    image: '/images/little-island.webp',
    fullResImage: 'https://assets.superjeffc.com/apps/little-island.jpg',
    gear: 'Sony A7C II + FE 24-50mm f/2.8 G',
    settings: '1/800s @ f/2.8, ISO 100',
    story: 'Captured on a crisp November evening. The golden hour sun peeked right through the Manhattan Bridge superstructure, creating a warm magical glow.'
  },
  {
    id: 'p2',
    title: 'Pier 57',
    client: 'Elena Vance',
    locationId: 'pier-57',
    locationName: 'Pier 57',
    category: 'portraits',
    categoryLabel: 'Solo Portraits',
    image: '/images/pier-57.webp',
    fullResImage: 'https://assets.superjeffc.com/apps/little-island2.jpg',
    gear: 'Sony A7C II + FE 24-50mm f/2.8 G',
    settings: '1/250s @ f/7.1, ISO 125',
    story: 'Vibrant rooftop portrait overlooking Little Island and the Lower Manhattan skyline from Pier 57 on a clear summer afternoon.'
  },
  {
    id: 'p3',
    title: 'Gantry Plaza Waterfront Glow',
    client: 'Maya Lin',
    locationId: 'gantry-park',
    locationName: 'Chinatown',
    category: 'portraits',
    categoryLabel: 'Solo Portraits',
    image: '/images/chinatown1.webp',
    fullResImage: 'https://assets.superjeffc.com/apps/chinatown1.jpg',
    gear: 'Sony A7C II + FE 24-50mm f/2.8 G',
    settings: '1/2000s @ f/2.8, ISO 100',
    story: 'Sunset light reflecting off the East River piers at Gantry Plaza State Park with clear views of the Midtown Manhattan skyline.'
  },
  {
    id: 'p4',
    title: 'Poconos Nature Trail Escape',
    client: 'Michael & Claire',
    locationId: 'poconos',
    locationName: 'Poconos Mountains',
    category: 'couples',
    categoryLabel: 'Couples',
    image: '/images/hiking.webp',
    fullResImage: 'https://assets.superjeffc.com/apps/hiking.jpg',
    gear: 'Sony A7C II + FE 24-50mm f/2.8 G',
    settings: '1/640s @ f/2.8, ISO 200',
    story: 'A serene outdoor adventure session captured along lush forest trails in the Poconos — available as part of custom Tri-State day trip packages.'
  },
  {
    id: 'p5',
    title: 'Gantry Pier Twilight Promenade',
    client: 'James & Jessica',
    locationId: 'gantry-park',
    locationName: 'Chinatown',
    category: 'couples',
    categoryLabel: 'Couples',
    image: '/images/chinatown2.webp',
    fullResImage: 'https://assets.superjeffc.com/apps/chinatown2.jpg',
    gear: 'Sony A7C II + FE 24-50mm f/2.8 G',
    settings: '1/1000s @ f/2.8, ISO 100',
    story: 'A serene twilight session along the restored industrial gantries and East River wooden promenade at Gantry Plaza State Park.'
  },
  {
    id: 'p6',
    title: 'Golden Hour Coastal Overlook',
    client: 'Travel Portrait',
    locationId: 'hong-kong',
    locationName: 'Hong Kong',
    category: 'portraits',
    categoryLabel: 'Solo Portraits',
    image: '/images/hong-kong1.webp',
    fullResImage: 'https://assets.superjeffc.com/apps/hong-kong1.jpg',
    gear: 'Sony A7C II + FE 24-50mm f/2.8 G',
    settings: '37mm, Golden Hour',
    story: 'Golden hour overlook above the harbor and coastal bay in Hong Kong, framed by hillside greenery as the evening sun warms the horizon.'
  },
  {
    id: 'p7',
    title: 'Heritage Stone Steps Portrait',
    client: 'Travel Portrait',
    locationId: 'hong-kong',
    locationName: 'Hong Kong',
    category: 'portraits',
    categoryLabel: 'Solo Portraits',
    image: '/images/hong-kong2.webp',
    fullResImage: 'https://assets.superjeffc.com/apps/hong-kong2.jpg',
    gear: 'Sony A7C II + FE 24-50mm f/2.8 G',
    settings: '1/125s @ f/2.8, ISO 800',
    story: 'Candid portrait seated on weathered granite steps framed by classic stone pillars and a black collapsible iron gate with warm interior light.'
  }
];

export function isPromoActiveNow(): boolean {
  if (typeof __PROMO_EXPIRED_AT_BUILD__ !== 'undefined' && __PROMO_EXPIRED_AT_BUILD__) {
    return false;
  }
  return isPromotionalPricingActive();
}

const BASE_SERVICE_PACKAGES: Omit<PackageItem, 'price' | 'originalPrice'>[] = [
  {
    id: 'express',
    name: 'Express 30-Minute Session',
    tagline: 'Ideal for quick solo portraits, simple headshots, or a fast couples shoot in 1 NYC spot.',
    duration: '30 Minutes',
    partySize: 'Up to 2 People',
    locationsCount: 1,
    editedPhotos: 5,
    outfitChanges: 1,
    features: [
      'One Location (30 Mins Maximum)',
      'Up to 2 People Included',
      'All Original Photos Included (~75–125)',
      '33 MP Ultra-High Resolution (Print-Ready)',
      '5 Touch-Up Edits (7-Day Turnaround)',
      'Same-Day Original Photo Delivery'
    ]
  },
  {
    id: 'signature',
    name: 'Signature 1-Hour Session',
    tagline: 'Our most popular session for couples and individual portrait shoots.',
    duration: '60 Minutes (1 Hr Max)',
    partySize: 'Up to 2 People',
    locationsCount: 1,
    editedPhotos: 10,
    outfitChanges: 1,
    popular: true,
    features: [
      'One Location (60 Mins Maximum)',
      'Up to 2 People Included',
      'All Original Photos Included (~150–250)',
      '33 MP Ultra-High Resolution (Print-Ready)',
      '10 Touch-Up Edits (7-Day Turnaround)',
      'Same-Day Original Photo Delivery'
    ]
  },
  {
    id: 'deluxe',
    name: 'Deluxe 1-Hour Session',
    tagline: 'Full session with more edits for a complete gallery of memories.',
    duration: '60 Minutes (1 Hr Max)',
    partySize: 'Up to 2 People',
    locationsCount: 1,
    editedPhotos: 20,
    outfitChanges: 1,
    features: [
      'One Location (60 Mins Maximum)',
      'Up to 2 People Included',
      'All Original Photos Included (~150–250)',
      '33 MP Ultra-High Resolution (Print-Ready)',
      '20 Touch-Up Edits (7-Day Turnaround)',
      'Same-Day Original Photo Delivery'
    ]
  }
];

export function getServicePackages(promoActive: boolean): PackageItem[] {
  return BASE_SERVICE_PACKAGES.map((pkg) => ({
    ...pkg,
    ...getResolvedPackagePrice(pkg.id, promoActive),
  }));
}

export const SERVICE_PACKAGES: PackageItem[] = getServicePackages(isPromoActiveNow());

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    name: 'Sarah & Andrew Sterling',
    role: 'Couples',
    location: 'Central Park & Bow Bridge',
    quote: 'Jeff made us feel so comfortable in front of the camera! We took our couple photos at Central Park during golden hour, and people literally gasp when they see our photos. He knew every hidden angle away from crowds!',
    rating: 5,
    date: 'October 2025',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 't2',
    name: 'Jonathan Rivera',
    role: 'Couples',
    location: 'Brooklyn Bridge Walkway',
    quote: 'We took sunrise photos on the Brooklyn Bridge walkway with the Midtown skyline glowing behind us. Jeff helped us plan the exact spot, timed the light flawlessly, and caught every raw emotion. 1000% recommend!',
    rating: 5,
    date: 'December 2025',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 't3',
    name: 'Chloe Bennett',
    role: 'Solo Portraits',
    location: 'SoHo Cast-Iron District',
    quote: 'As a traveler visiting New York from London, I needed portrait photos that captured true NYC elegance. Jeff is an absolute master of natural light. Turned around my gallery super fast and every shot looks incredible.',
    rating: 5,
    date: 'January 2026',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
  }
];

export const FAQS: FaqItem[] = [
  {
    category: 'weather',
    question: 'What happens if it rains on our scheduled shoot day?',
    answer: 'If rain or inclement weather is forecasted on your scheduled shoot date, we will gladly reschedule your session to a clear backup date or time during your stay. All packages and the $100 booking deposit are non-refundable.'
  },
  {
    category: 'booking',
    question: 'What is your deposit, cancellation, and refund policy?',
    answer: 'A $100 non-refundable deposit officially reserves your date and time, as that time slot is held exclusively for you. All session fees and deposits are non-refundable once booked. If your travel plans change or unexpected circumstances arise, we offer flexible rescheduling with at least 48 hours notice (or complimentary rescheduling in the event of inclement weather).'
  },
  {
    category: 'locations',
    question: 'Which NYC photoshoot locations do you recommend?',
    answer: 'We recommend iconic NYC spots such as Central Park, DUMBO, and waterfront parks. Each location provides a distinct NYC backdrop, from classic architectural drama to serene natural paths.'
  },
  {
    category: 'booking',
    question: 'How far in advance should I book my session?',
    answer: 'We recommend booking 2 to 4 weeks in advance. However, we always keep a few flexible rush slots open for travelers visiting NYC on short notice!'
  },
  {
    category: 'delivery',
    question: 'How and when will I receive my photos?',
    answer: 'Because we shoot dual RAW + JPG on a 33-megapixel full-frame Sony camera, you will receive full access to your private online gallery containing ALL original, full-resolution photos the very same day! Each photo is captured in ultra-crisp 33 MP detail (perfect for large wall prints and canvases). You can download all your shots immediately and select your favorites for custom touch-up editing, delivered within 7 days after you make your selections.'
  },
  {
    category: 'locations',
    question: 'Do you help with posing and direction during the shoot?',
    answer: 'Absolutely! Throughout the entire shoot, Jeff will guide and direct you with gentle, natural prompts and movement so you never have to worry about how to pose or feel stiff or staged.'
  },
  {
    category: 'booking',
    question: 'How many people can join the photoshoot?',
    answer: 'All packages include up to 2 people, making them perfect for solo portraits, couples, or friends. If you are bringing a family or larger group (3+ people), additional guests can be added for $50 per person. For groups and families, we recommend our 60-Minute Signature or Deluxe sessions to ensure plenty of camera time for both group portraits and individual photos.'
  }
];

