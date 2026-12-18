export type BuiltInCategoryId =
  | 'phones-tablets'
  | 'tablets-ipads'
  | 'mac-laptops'
  | 'pc-monitors'
  | 'audio-sound'
  | 'wearables'
  | 'power-charging'
  | 'creator-gear'
  | 'network-smart'
  | 'cases-style';

export type CategoryId = 'all' | BuiltInCategoryId | (string & {});

export type BrandName =
  | 'Apple'
  | 'Samsung'
  | 'Google'
  | 'OnePlus'
  | 'Xiaomi'
  | 'Nothing'
  | 'Asus'
  | 'Lenovo'
  | 'LG'
  | 'Sony'
  | 'Marshall'
  | 'JBL'
  | 'Anker'
  | 'DJI'
  | 'TP-Link'
  | 'Baseus'
  | (string & {});

export type ProductCondition = 'Brand New' | 'Certified Pre-Owned';

export interface SubCategoryItem {
  id: string;
  label: string;
  description: string;
}

export interface CategoryNode {
  id: Exclude<CategoryId, 'all'>;
  label: string;
  tagline: string;
  subCategories: SubCategoryItem[];
  featuredBrands: BrandName[];
  featuredProductId: string;
}

export interface BrandDirectoryEntry {
  name: BrandName;
  origin: string;
  specialty: string;
  categories: { categoryId: Exclude<CategoryId, 'all'>; label: string; subCategoryId?: string }[];
}

export interface StorageVariant {
  label: string;
  price: number;
  regularPrice?: number;
}

export interface ColorOption {
  name: string;
  hex: string;
}

export interface ProductSpecs {
  display: string;
  chipset: string;
  camera: string;
  battery: string;
  connectivity: string;
  weight: string;
}

export interface Product {
  id: string;
  name: string;
  brand: BrandName;
  category: Exclude<CategoryId, 'all'>;
  subCategoryId: string;
  subCategoryLabel: string;
  condition: ProductCondition;
  batteryHealthNote?: string;
  tagline: string;
  image?: string;
  illustrationType?:
    | 'ipad'
    | 'pixel'
    | 'nothing'
    | 'headphones'
    | 'powerbank'
    | 'speaker'
    | 'foldable'
    | 'marshall'
    | 'drone'
    | 'charger'
    | 'case'
    | 'watch'
    | 'laptop'
    | 'macmini'
    | 'monitor'
    | 'ssd'
    | 'camera'
    | 'router';
  status: 'In Stock' | 'Pre-Order' | 'Limited Stock';
  warrantySummary: string;
  variants: StorageVariant[];
  colors: ColorOption[];
  specs: ProductSpecs;
  featured?: boolean;
  isHotDeal?: boolean;
  emiZeroEligible?: boolean;
  description: string;
}

export interface PartnerBank {
  id: string;
  name: string;
  shortName: string;
  zeroPercentMaxMonths: number;
  maxMonths: number;
  processingFeePercent: number;
  offerNote?: string;
}

export interface TradeInDevice {
  id: string;
  name: string;
  brand: string;
  baseValue: number;
  storageBonus: Record<string, number>;
}

export interface BranchLocation {
  id: string;
  name: string;
  city: 'Dhaka' | 'Regional';
  address: string;
  hours: string;
  phone: string;
  services: string[];
  isServiceCenter?: boolean;
}

export interface BuyingGuide {
  id: string;
  category: string;
  readTime: string;
  date: string;
  title: string;
  excerpt: string;
  sections: { heading: string; body: string }[];
}

export const HERO_IMAGE = '/assets/images/hero_flagship_gadgets_1797134167848.jpg';
export const SHOWROOM_IMAGE = '/assets/images/store_showroom_dhaka_1797134169113.jpg';

export const PARTNER_BANKS: PartnerBank[] = [
  {
    id: 'ebl',
    name: 'Eastern Bank PLC (EBL)',
    shortName: 'EBL',
    zeroPercentMaxMonths: 6,
    maxMonths: 36,
    processingFeePercent: 0,
    offerNote: 'Extra ৳2,500 cashback on EBL Visa Signature',
  },
  {
    id: 'city',
    name: 'City Bank AMEX',
    shortName: 'City AMEX',
    zeroPercentMaxMonths: 6,
    maxMonths: 36,
    processingFeePercent: 0,
    offerNote: '3x Membership Rewards points on flagship orders',
  },
  {
    id: 'brac',
    name: 'BRAC Bank PLC',
    shortName: 'BRAC',
    zeroPercentMaxMonths: 6,
    maxMonths: 24,
    processingFeePercent: 0,
    offerNote: '0% EMI up to 6 months on all Apple & Samsung models',
  },
  {
    id: 'mtb',
    name: 'Mutual Trust Bank (MTB)',
    shortName: 'MTB',
    zeroPercentMaxMonths: 6,
    maxMonths: 36,
    processingFeePercent: 0,
  },
  {
    id: 'scb',
    name: 'Standard Chartered BD',
    shortName: 'SCB',
    zeroPercentMaxMonths: 3,
    maxMonths: 24,
    processingFeePercent: 0,
  },
  {
    id: 'prime',
    name: 'Prime Bank PLC',
    shortName: 'Prime',
    zeroPercentMaxMonths: 6,
    maxMonths: 24,
    processingFeePercent: 0,
  },
  {
    id: 'dbbl',
    name: 'Dutch-Bangla Bank (DBBL)',
    shortName: 'DBBL',
    zeroPercentMaxMonths: 6,
    maxMonths: 24,
    processingFeePercent: 0,
  },
  {
    id: 'ucb',
    name: 'United Commercial Bank (UCB)',
    shortName: 'UCB',
    zeroPercentMaxMonths: 6,
    maxMonths: 36,
    processingFeePercent: 0,
  },
  {
    id: 'bankasia',
    name: 'Bank Asia PLC',
    shortName: 'Bank Asia',
    zeroPercentMaxMonths: 6,
    maxMonths: 24,
    processingFeePercent: 0,
  },
];

export const TRADE_IN_DEVICES: TradeInDevice[] = [
  {
    id: 'ti-ip15pm',
    name: 'iPhone 15 Pro Max',
    brand: 'Apple',
    baseValue: 92000,
    storageBonus: { '256GB': 0, '512GB': 9000, '1TB': 16000 },
  },
  {
    id: 'ti-ip14pro',
    name: 'iPhone 14 Pro',
    brand: 'Apple',
    baseValue: 64000,
    storageBonus: { '128GB': 0, '256GB': 6000, '512GB': 11000 },
  },
  {
    id: 'ti-ip13',
    name: 'iPhone 13',
    brand: 'Apple',
    baseValue: 38000,
    storageBonus: { '128GB': 0, '256GB': 4500 },
  },
  {
    id: 'ti-s24u',
    name: 'Samsung Galaxy S24 Ultra',
    brand: 'Samsung',
    baseValue: 74000,
    storageBonus: { '256GB': 0, '512GB': 7000 },
  },
  {
    id: 'ti-mba-m2',
    name: 'MacBook Air M2 (13")',
    brand: 'Apple',
    baseValue: 78000,
    storageBonus: { '256GB': 0, '512GB': 10000 },
  },
];

export const BRANCH_LOCATIONS: BranchLocation[] = [
  {
    id: 'jfp',
    name: 'Jamuna Future Park Flagship',
    city: 'Dhaka',
    address: 'Level 4, Zone A (West Court), Shop 28D, Kuril, Dhaka',
    hours: '11:00 AM – 9:00 PM (Wed Closed)',
    phone: '+880 1711-002828',
    services: ['Flagship Showroom', 'Instant Exchange', 'Card & Cardless EMI', 'AG Care Desk'],
    isServiceCenter: true,
  },
  {
    id: 'bcd-l5',
    name: 'Bashundhara City Level 5',
    city: 'Dhaka',
    address: 'Level 5, Block A, Shop 4–5, Panthapath, Dhaka',
    hours: '10:30 AM – 8:30 PM (Tue Closed)',
    phone: '+880 1711-004505',
    services: ['Sales & Accessories', 'EMI POS', 'Express Pickup'],
  },
  {
    id: 'bcd-b2',
    name: 'Bashundhara City Basement 2 & AG Care',
    city: 'Dhaka',
    address: 'Basement 2, Shop 26 & Rich Tower Level 5 Pickup Point, Panthapath',
    hours: '10:30 AM – 8:30 PM (Tue Closed)',
    phone: '+880 1711-002626',
    services: ['AG Care Repair Lab', 'ReNew Verification', 'Warranty Claim', 'Device Exchange'],
    isServiceCenter: true,
  },
  {
    id: 'eastern',
    name: 'Eastern Plaza Branch',
    city: 'Dhaka',
    address: 'Level 2, Shop 48–49–50, Hatirpool, Dhaka',
    hours: '10:30 AM – 8:30 PM (Sun Closed)',
    phone: '+880 1711-004850',
    services: ['Smartphones & Audio', 'Exchange Desk', 'EMI POS'],
  },
  {
    id: 'cumilla',
    name: 'Cumilla Regional Outlet',
    city: 'Regional',
    address: 'Rupayan Delowar Tower, Kandirpar, Cumilla',
    hours: '10:00 AM – 8:30 PM (Fri Half-Day)',
    phone: '+880 1711-007711',
    services: ['Sales & Pre-Order', 'EMI POS', 'Pickup Point'],
  },
  {
    id: 'rajshahi',
    name: 'Rajshahi Regional Outlet',
    city: 'Regional',
    address: 'Theme Omor Plaza, New Market Road, Rajshahi',
    hours: '10:00 AM – 8:30 PM (Thu Closed)',
    phone: '+880 1711-008822',
    services: ['Sales & Accessories', 'EMI POS', 'Pickup Point'],
  },
];

export const BUYING_GUIDES: BuyingGuide[] = [
  {
    id: 'iphone-region-guide',
    category: 'Buyer Guide',
    readTime: '4 min read',
    date: 'Updated Dec 2026',
    title: 'LL/A vs ZP/A vs HK Variants: Which iPhone Should You Buy in Bangladesh?',
    excerpt:
      'Understanding physical SIM slots, eSIM flexibility, warranty validity, and resale value across regional Apple models.',
    sections: [
      {
        heading: '1. Physical SIM vs Dual eSIM',
        body: 'US models (LL/A) support Dual eSIM with no physical SIM tray, which works seamlessly with Grameenphone, Robi, and Banglalink eSIM profiles. Singapore (ZP/A) and Global models retain one physical nano-SIM slot plus eSIM, making carrier swaps effortless while traveling.',
      },
      {
        heading: '2. Official Warranty & Resale Value',
        body: 'Both LL/A and ZP/A carry identical 1-year global Apple hardware coverage. Keep the original sealed box, IMEI invoice sticker, and cable intact to claim priority diagnostics at AliGadgets Care or authorized service hubs.',
      },
    ],
  },
  {
    id: 'emi-zero-interest',
    category: 'EMI & Finance',
    readTime: '3 min read',
    date: 'Updated Dec 2026',
    title: 'How Cardless & 0% Bank Credit Card EMI Work in Bangladesh',
    excerpt:
      'Split your MacBook or flagship phone into 3 to 36 monthly installments with or without a credit card.',
    sections: [
      {
        heading: '31+ Partner Banks 0% Credit Card EMI',
        body: 'With EBL, City Bank AMEX, BRAC Bank, DBBL, UCB, and MTB credit cards, orders above ৳10,000 qualify for 0% interest over 3 or 6 months and extended plans up to 36 months.',
      },
      {
        heading: 'Cardless EMI for Professionals & Students',
        body: 'No credit card required: salaried professionals, business owners, and university students can finance Brand New or AliGadgets ReNew devices with a 30%–50% down payment and 6–12 monthly installments.',
      },
    ],
  },
  {
    id: 'trade-in-checklist',
    category: 'ReNew & Trade-In',
    readTime: '3 min read',
    date: 'Updated Dec 2026',
    title: '42-Point AliGadgets ReNew Check & Maximum Trade-In Guide',
    excerpt:
      'How battery health, True Tone, Face ID verification, and original packaging ensure reliable certified pre-owned upgrades.',
    sections: [
      {
        heading: 'Bring Your Original Box & NID Copy',
        body: 'Devices accompanied by their matching IMEI retail box receive up to ৳6,000 higher trade-in valuation. Our Jamuna Future Park and Bashundhara City desks complete physical diagnostics in under 15 minutes.',
      },
      {
        heading: '42-Point Lab Verification for ReNew',
        body: 'Every AliGadgets ReNew pre-owned device passes watertight seal pressure tests, battery cycle verification, and logic-board checks backed by a 6-month replacement warranty.',
      },
    ],
  },
];

export const ALIGADGETS_PRIORITIES = [
  {
    index: '01.',
    title: 'Sealed-Box IMEI Verification',
    summary:
      'Every flagship unit is unboxed and serial-verified in front of you or via live video dispatch before leaving our vault.',
  },
  {
    index: '02.',
    title: 'Card & Cardless 0% EMI',
    summary:
      'Transparent BDT pricing with 0% EMI across 31+ partner banks plus 30% down-payment Cardless EMI options.',
  },
  {
    index: '03.',
    title: 'ReNew 42-Point Pre-Owned',
    summary:
      'Handpicked Brand New flagships alongside 42-point certified pre-owned devices with verified battery health.',
  },
  {
    index: '04.',
    title: 'AliGadgets Priority Care & B2B',
    summary:
      'Dedicated repair labs, 7-day defect swap protection, 15-minute trade-in upgrades, and corporate procurement.',
  },
];

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString('en-US')}`;
}
