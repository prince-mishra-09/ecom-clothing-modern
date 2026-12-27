import {
  ALL_CATEGORIES,
  ALL_COLORS,
  ALL_FITS,
  ALL_OCCASIONS,
  ALL_SIZES,
  AiExtractedPreferences,
  DEFAULT_MAX_PRICE,
  FilterState,
  FitType,
  OccasionType,
  Product,
  ProductCategory,
} from '../types/store';
import { filterAndSortProducts, formatINR } from './filterEngine';

export interface StylistResponse {
  reply: string;
  extracted: AiExtractedPreferences;
  matchedProducts: Product[];
  isDemo: boolean;
}

const BACKEND_ENDPOINT = import.meta.env.VITE_AI_STYLIST_ENDPOINT as string | undefined;

export function isLiveAiConfigured(): boolean {
  return Boolean(BACKEND_ENDPOINT && BACKEND_ENDPOINT.trim().length > 0);
}

function sanitizePreferences(raw: Partial<AiExtractedPreferences>): AiExtractedPreferences {
  const validCategories = new Set(ALL_CATEGORIES.map((c) => c.toLowerCase()));
  const validColors = new Set(ALL_COLORS.map((c) => c.name.toLowerCase()));
  const validFits = new Set(ALL_FITS.map((f) => f.toLowerCase()));
  const validOccasions = new Set(ALL_OCCASIONS.map((o) => o.toLowerCase()));
  const validSizes = new Set(ALL_SIZES);

  const out: AiExtractedPreferences = {};
  if (raw.reset) out.reset = true;

  if (Array.isArray(raw.categories)) {
    const matched = raw.categories
      .map((c) => ALL_CATEGORIES.find((v) => v.toLowerCase() === String(c).toLowerCase()))
      .filter((c): c is ProductCategory => Boolean(c) && validCategories.has(c!.toLowerCase()));
    if (matched.length) out.categories = Array.from(new Set(matched));
  }

  if (Array.isArray(raw.colors)) {
    const matched = raw.colors
      .map((c) => ALL_COLORS.find((v) => v.name.toLowerCase() === String(c).toLowerCase())?.name)
      .filter((c): c is string => Boolean(c) && validColors.has(c!.toLowerCase()));
    if (matched.length) out.colors = Array.from(new Set(matched));
  }

  if (Array.isArray(raw.fit)) {
    const matched = raw.fit
      .map((f) => ALL_FITS.find((v) => v.toLowerCase() === String(f).toLowerCase()))
      .filter((f): f is FitType => Boolean(f) && validFits.has(f!.toLowerCase()));
    if (matched.length) out.fit = Array.from(new Set(matched));
  }

  if (Array.isArray(raw.occasions)) {
    const matched = raw.occasions
      .map((o) => ALL_OCCASIONS.find((v) => v.toLowerCase() === String(o).toLowerCase()))
      .filter((o): o is OccasionType => Boolean(o) && validOccasions.has(o!.toLowerCase()));
    if (matched.length) out.occasions = Array.from(new Set(matched));
  }

  if (Array.isArray(raw.sizes)) {
    const matched = raw.sizes.map((s) => String(s).toUpperCase()).filter((s) => validSizes.has(s));
    if (matched.length) out.sizes = Array.from(new Set(matched));
  }

  if (typeof raw.minPrice === 'number' && Number.isFinite(raw.minPrice) && raw.minPrice >= 0) {
    out.minPrice = Math.round(raw.minPrice);
  }
  if (typeof raw.maxPrice === 'number' && Number.isFinite(raw.maxPrice) && raw.maxPrice > 0) {
    out.maxPrice = Math.round(raw.maxPrice);
  }
  if (typeof raw.explanation === 'string' && raw.explanation.trim()) {
    out.explanation = raw.explanation.trim();
  }
  return out;
}

const COLOR_MAP: Record<string, string> = {
  black: 'Black',
  grey: 'Heather Grey',
  gray: 'Heather Grey',
  blue: 'Royal Blue',
  royal: 'Royal Blue',
  cream: 'Cream',
  white: 'White',
  charcoal: 'Charcoal',
  pink: 'Dusty Pink',
  mint: 'Mint',
  red: 'Red',
  navy: 'Navy',
  cyan: 'Cyan',
};

const CAT_PATTERNS: Array<[RegExp, ProductCategory]> = [
  [/\b(hoodies?|zippers?|pullovers?)\b/i, 'Hoodies'],
  [/\b(waffles?)\b/i, 'Waffle Archive'],
  [/\b(oversized|boxy|tees?|t-?shirts?)\b/i, 'Oversized Tees'],
  [/\b(shirts?|striped)\b/i, 'Shirts'],
  [/\b(sweatpants?|joggers?|pants?|bottoms?)\b/i, 'Sweatpants'],
  [/\b(raglans?)\b/i, 'Raglan Wear'],
  [/\b(ringers?)\b/i, 'Ringer Tees'],
  [/\b(cords?|co-?ords?|sets?)\b/i, 'Cord Sets'],
  [/\b(bundles?|combos?|duos?)\b/i, 'Bundles'],
  [/\b(baby tees?)\b/i, 'Baby Tees'],
  [/\b(crop tops?|crops?)\b/i, 'Crop Tops'],
];

const FIT_PATTERNS: Array<[RegExp, FitType]> = [
  [/\bboxy\b/i, 'Boxy'],
  [/\boversized\b/i, 'Oversized'],
  [/\bbaggy\b/i, 'Baggy'],
  [/\brelaxed\b/i, 'Relaxed'],
  [/\bcropped\b/i, 'Cropped'],
];

function parseLocally(
  message: string,
  currentFilters: FilterState,
  products: Product[]
): StylistResponse {
  const lower = message.toLowerCase();

  if (/\b(reset|clear all|show all|remove preferences|start over)\b/i.test(lower)) {
    return {
      reply: "All filters cleared! You're back to exploring the full WYBE Clothing drop.",
      extracted: { reset: true, explanation: 'All filters cleared.' },
      matchedProducts: products.slice(0, 4),
      isDemo: true,
    };
  }

  const colors = Array.from(
    new Set(
      Object.entries(COLOR_MAP)
        .filter(([k]) => new RegExp(`\\b${k}\\b`, 'i').test(lower))
        .map(([, v]) => v)
    )
  );
  const categories = CAT_PATTERNS.filter(([re]) => re.test(lower)).map(([, c]) => c);
  const fits = FIT_PATTERNS.filter(([re]) => re.test(lower)).map(([, f]) => f);

  const budgetMatch = lower.replace(/,/g, '').match(/(?:under|below|max|within|around|budget)?\s*(?:₹|rs\.?)?\s*(\d{3,5})/i);
  const maxPrice = budgetMatch && Number(budgetMatch[1]) >= 500 && Number(budgetMatch[1]) <= 15000
    ? Number(budgetMatch[1])
    : undefined;

  if (!colors.length && !categories.length && !fits.length && !maxPrice) {
    return {
      reply:
        'Tell me your vibe! Try "black boxy hoodie under ₹2,500", "waffle tees", or "baggy sweatpants".',
      extracted: {},
      matchedProducts: [],
      isDemo: true,
    };
  }

  const extracted: AiExtractedPreferences = {
    ...(colors.length ? { colors } : {}),
    ...(categories.length ? { categories } : {}),
    ...(fits.length ? { fit: fits } : {}),
    ...(maxPrice ? { maxPrice } : {}),
  };

  const merged: FilterState = {
    ...currentFilters,
    colors: colors.length ? colors : currentFilters.colors,
    categories: categories.length ? categories : currentFilters.categories,
    fits: fits.length ? fits : currentFilters.fits,
    maxPrice: maxPrice ?? currentFilters.maxPrice,
  };

  const matches = filterAndSortProducts(products, merged);
  const desc = [
    fits.join('/'),
    categories.join(', '),
    colors.length ? `in ${colors.join(' & ')}` : '',
    maxPrice && maxPrice < DEFAULT_MAX_PRICE ? `under ${formatINR(maxPrice)}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  extracted.explanation = `Showing ${matches.length} WYBE matches (${desc || 'filtered drop'}).`;

  return {
    reply: matches.length
      ? `Dialed in! I filtered the WYBE drop to show ${matches.length} pieces matching ${desc}. Tap any item below to open it in 3D.`
      : `No exact matches for ${desc} right now. Try relaxing a filter or saying "reset everything".`,
    extracted,
    matchedProducts: matches.slice(0, 4),
    isDemo: true,
  };
}

export async function askAiStylist(
  message: string,
  currentFilters: FilterState,
  products: Product[],
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<StylistResponse> {
  if (isLiveAiConfigured() && BACKEND_ENDPOINT) {
    try {
      const response = await fetch(BACKEND_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          currentFilters,
          history: conversationHistory.slice(-8),
          catalogueMeta: {
            categories: ALL_CATEGORIES,
            colors: ALL_COLORS.map((c) => c.name),
            fits: ALL_FITS,
            occasions: ALL_OCCASIONS,
            sizes: ALL_SIZES,
          },
        }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const extracted = sanitizePreferences(data.filters || {});
      const merged: FilterState = { ...currentFilters };
      if (!extracted.reset) {
        if (extracted.categories) merged.categories = extracted.categories;
        if (extracted.colors) merged.colors = extracted.colors;
        if (extracted.fit) merged.fits = extracted.fit;
        if (extracted.occasions) merged.occasions = extracted.occasions;
        if (extracted.sizes) merged.sizes = extracted.sizes;
        if (extracted.minPrice !== undefined) merged.minPrice = extracted.minPrice;
        if (extracted.maxPrice !== undefined) merged.maxPrice = extracted.maxPrice;
      }
      const matchedProducts = extracted.reset
        ? products.slice(0, 4)
        : filterAndSortProducts(products, merged).slice(0, 4);
      return {
        reply: String(data.reply || 'Updated your WYBE drop picks.'),
        extracted,
        matchedProducts,
        isDemo: false,
      };
    } catch {
      return parseLocally(message, currentFilters, products);
    }
  }
  await new Promise((r) => setTimeout(r, 380));
  return parseLocally(message, currentFilters, products);
}
