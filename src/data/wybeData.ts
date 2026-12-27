/**
 * Official WYBE CLOTHING brand details & verified policies
 * Source of truth:
 * - https://www.wybeclothing.com/
 * - https://www.wybeclothing.com/policies/contact-information
 * - https://www.wybeclothing.com/policies/shipping-policy
 * - https://www.wybeclothing.com/policies/refund-policy
 */

export const WYBE_BRAND = {
  name: 'WYBE CLOTHING',
  shortName: 'WYBE',
  tagline: 'Premium streetwear for the bold generation. Designed to stand out.',
  statement: 'WYBE — Wear Your Vibe.',
  country: 'India',
  website: 'https://www.wybeclothing.com/',
  email: 'info@wybeclothing.com',
  phone: '+91-9890750640',
  instagram: '@wybe.clothing',
  instagramUrl: 'https://www.instagram.com/wybe.clothing/',
  supportHours: 'Monday–Saturday, 10 AM–6 PM IST',
  responseTime: 'Within 24 business hours',
  footerCredit: 'Designed and Developed by Prince Mishra, XWake.com',
} as const;

export const WYBE_POLICIES = {
  shipping: {
    title: 'Shipping Policy',
    url: 'https://www.wybeclothing.com/policies/shipping-policy',
    processing: '24 to 48 business hours (excluding Sundays and national holidays)',
    prepaidNote: 'FREE Shipping on all prepaid orders (UPI, Debit/Credit Card, NetBanking, Wallets).',
    codFee: 100,
    codNote: 'Flat ₹100 COD handling fee applies on Cash on Delivery orders.',
    partners: 'Delhivery, BlueDart, Xpressbees, Shadowfax',
    international: 'Currently ships exclusively within India.',
    zones: [
      { label: 'Metro Cities (Delhi NCR, Mumbai, Bengaluru, Kolkata, Chennai, Hyderabad)', eta: '3–6 Business Days' },
      { label: 'Rest of India (Tier 2 & Tier 3 Cities)', eta: '4–7 Business Days' },
      { label: 'Special & Remote Regions (J&K, North-East, Island territories)', eta: '6–9 Business Days' },
    ],
  },
  refund: {
    title: 'Return & Refund Policy',
    url: 'https://www.wybeclothing.com/policies/refund-policy',
    window: '3 days of delivery',
    damageWindow: '48 hours of delivery (with clear photos & unboxing video where available)',
    summary:
      'Products must be unworn, unwashed, unused with original tags intact. Size chart mismatch qualifies for replacement (subject to stock & QC; up to 20 days processing). Refunds apply only to verified wrong or severely damaged product claims.',
  },
  contact: {
    title: 'Contact Information',
    url: 'https://www.wybeclothing.com/policies/contact-information',
  },
} as const;

export interface NavCollectionItem {
  label: string;
  collection: string;
  handle: string;
}

export const MEN_COLLECTIONS: NavCollectionItem[] = [
  { label: 'Hoodies Him', collection: 'Hoodies Him', handle: 'hoodies-him' },
  { label: 'Waffle Archive', collection: 'Waffle Archive', handle: 'waffle-archive' },
  { label: 'Raglan Wear', collection: 'Raglan Wear', handle: 'raglan-wear' },
  { label: 'Ringer Tees', collection: 'Ringer Tees', handle: 'ringer-tees' },
  { label: 'Men Shirts', collection: 'Men Shirts', handle: 'mens-shirts' },
  { label: 'Sweatpants', collection: 'Sweatpants', handle: 'joggers' },
  { label: 'Oversized Tees', collection: 'Oversized Tees Men', handle: 'men-oversized' },
  { label: 'Men Bundles', collection: 'Men Bundles', handle: 'mens-bundle' },
  { label: 'Cord Sets', collection: 'Cord Sets', handle: 'the-cord-sets' },
  { label: 'Classic Crew', collection: 'Classic Crew Men', handle: 'classic-crew-men' },
];

export const WOMEN_COLLECTIONS: NavCollectionItem[] = [
  { label: 'Hoodies Her', collection: 'Hoodies Her', handle: 'hoodies-her' },
  { label: 'Classic Crew Women', collection: 'Classic Crew Women', handle: 'classic-crew-women' },
  { label: 'Oversized T-shirts', collection: 'Oversized T-shirts Women', handle: 'oversized-t-shirt-women' },
  { label: 'Baby Tees', collection: 'Baby Tees', handle: 'crop-top' },
  { label: 'Full Sleeve Crop Tops', collection: 'Full Sleeve Crop Tops', handle: 'full-sleeves-crop-top' },
  { label: "Women's Striped Shirts", collection: "Women's Striped Shirts", handle: 'women-striped-shirts' },
];

export const EXTRA_COLLECTIONS: NavCollectionItem[] = [
  { label: 'New Arrivals', collection: 'New Arrivals', handle: 'new-arrival' },
  { label: 'Best Sellers', collection: 'Best Sellers', handle: 'best-seller' },
  { label: 'Signature Collection', collection: 'Signature Collection', handle: 'premium-men' },
  { label: 'Everyday Wear', collection: 'Everyday Wear', handle: 'everyday-wear' },
  { label: 'Exclusive Drops', collection: 'Exclusive Drops', handle: 'winter' },
];

/**
 * Simple Indian pincode transit zone lookup using official WYBE shipping policy estimates.
 */
export function estimateDeliveryByPincode(pincode: string): {
  valid: boolean;
  zone?: string;
  eta?: string;
  note?: string;
} {
  const clean = pincode.trim();
  if (!/^[1-9]\d{5}$/.test(clean)) {
    return { valid: false, note: 'Enter a valid 6-digit Indian pincode.' };
  }
  const first2 = Number(clean.slice(0, 2));
  const first3 = Number(clean.slice(0, 3));
  // Remote / North-East / J&K / Islands
  if ([18, 19, 78, 79].includes(first2) || first3 === 682 || first3 === 744) {
    return {
      valid: true,
      zone: 'Special & Remote Region',
      eta: '6–9 Business Days',
      note: 'Dispatched in 24–48 business hours. Free prepaid shipping · ₹100 COD fee.',
    };
  }
  // Major Metro prefixes (Delhi NCR, Mumbai, Bengaluru, Kolkata, Chennai, Hyderabad)
  if ([11, 12, 20, 40, 41, 50, 56, 60, 70].includes(first2)) {
    return {
      valid: true,
      zone: 'Metro City Express',
      eta: '3–6 Business Days',
      note: 'Dispatched in 24–48 business hours. Free prepaid shipping · ₹100 COD fee.',
    };
  }
  return {
    valid: true,
    zone: 'Rest of India (Tier 2 & 3)',
    eta: '4–7 Business Days',
    note: 'Dispatched in 24–48 business hours. Free prepaid shipping · ₹100 COD fee.',
  };
}
