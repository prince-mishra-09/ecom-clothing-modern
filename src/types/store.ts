export type ProductGender = 'Men' | 'Women' | 'Unisex';

export type ProductCategory =
  | 'Hoodies'
  | 'Oversized Tees'
  | 'Waffle Archive'
  | 'Shirts'
  | 'Sweatpants'
  | 'Raglan Wear'
  | 'Ringer Tees'
  | 'Cord Sets'
  | 'Bundles'
  | 'Classic Crew'
  | 'Baby Tees'
  | 'Crop Tops';

export type GarmentModelKind = 'tee' | 'hoodie' | 'shirt' | 'sweatpants';

export type FitType = 'Boxy' | 'Oversized' | 'Relaxed' | 'Regular' | 'Cropped' | 'Baggy';

export type OccasionType = 'Everyday' | 'Streetwear' | 'Gym' | 'Travel' | 'Lounge' | 'Night Out';

export type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'bestselling';

export interface ProductColor {
  name: string;
  hex: string;
  image?: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
  fitNote?: string;
}

export interface ProductModel3D {
  /** Public GLB path relative to /public */
  path: string;
  /** Garment silhouette category for proper camera & artwork mapping */
  kind: GarmentModelKind;
  /** Optional poster image while GLB loads or if WebGL is unavailable */
  poster?: string;
  /** Real front/back artwork texture URL overlaid/mapped onto the 3D scene */
  artworkImage?: string;
  /** Optional scale multiplier after bounding-box normalization */
  scale?: number;
  /** Optional vertical offset in scene units */
  positionY?: number;
  /** Optional initial Y rotation in radians */
  rotationY?: number;
  /** Optional whitelist of material names to tint on color switch */
  tintableMaterials?: string[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  gender: ProductGender;
  category: ProductCategory;
  price: number;
  originalPrice?: number;
  description: string;
  details: string[];
  fabric: string;
  fabricTag: string;
  gsm?: string;
  care: string[];
  fit: FitType;
  style: string[];
  occasion: OccasionType[];
  colors: ProductColor[];
  primaryColor: string;
  sizes: string[];
  stockStatus: 'in_stock' | 'low_stock' | 'sold_out';
  reviews: ProductReview[];
  image: string; // Real WYBE cdn.shopify.com editorial photo
  images: string[];
  shopifyUrl: string; // Direct link to real wybeclothing.com product page
  model3d: ProductModel3D;
  collections: string[];
  isNew?: boolean;
  isBestseller?: boolean;
  isTrending?: boolean;
  createdAt: string;
}

export interface FilterState {
  search: string;
  gender: 'All' | 'Men' | 'Women';
  categories: ProductCategory[];
  colors: string[];
  sizes: string[];
  fits: FitType[];
  fabrics: string[];
  occasions: OccasionType[];
  styles: string[];
  minPrice: number;
  maxPrice: number;
  inStockOnly: boolean;
  collection: string | null;
  sortBy: SortOption;
}

export interface AiExtractedPreferences {
  categories?: ProductCategory[];
  colors?: string[];
  style?: string[];
  fit?: FitType[];
  fabrics?: string[];
  occasions?: OccasionType[];
  sizes?: string[];
  minPrice?: number;
  maxPrice?: number;
  reset?: boolean;
  explanation?: string;
}

export interface AiChatMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  timestamp: string;
  appliedFilters?: AiExtractedPreferences;
  matchedProductIds?: string[];
  isDemo?: boolean;
}

export interface CartItem {
  productId: string;
  size: string;
  color: string;
  quantity: number;
}

export type AppRoute =
  | { view: 'home' }
  | { view: 'shop'; heading?: string; subtitle?: string }
  | { view: 'product'; slug: string };

export const ALL_CATEGORIES: ProductCategory[] = [
  'Hoodies',
  'Oversized Tees',
  'Waffle Archive',
  'Shirts',
  'Sweatpants',
  'Raglan Wear',
  'Ringer Tees',
  'Cord Sets',
  'Bundles',
  'Classic Crew',
  'Baby Tees',
  'Crop Tops',
];

export const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export const ALL_FITS: FitType[] = ['Boxy', 'Oversized', 'Relaxed', 'Regular', 'Cropped', 'Baggy'];

export const ALL_OCCASIONS: OccasionType[] = [
  'Everyday',
  'Streetwear',
  'Gym',
  'Travel',
  'Lounge',
  'Night Out',
];

export const ALL_COLORS = [
  { name: 'Black', hex: '#1A1A19' },
  { name: 'Heather Grey', hex: '#8B8D8F' },
  { name: 'Royal Blue', hex: '#2349A8' },
  { name: 'Cream', hex: '#E8E0D1' },
  { name: 'White', hex: '#F3F2EE' },
  { name: 'Charcoal', hex: '#3B3C3D' },
  { name: 'Acid Grey', hex: '#545558' },
  { name: 'Dusty Pink', hex: '#D8A2AD' },
  { name: 'Sky Blue', hex: '#7DA2C7' },
  { name: 'Mint', hex: '#9EC5B2' },
  { name: 'Camo', hex: '#5E634E' },
  { name: 'Red', hex: '#9E2B2B' },
  { name: 'Maroon', hex: '#5E2429' },
  { name: 'Cyan', hex: '#2E8EA3' },
  { name: 'Navy', hex: '#1F2C44' },
];

export const DEFAULT_MAX_PRICE = 5000;

export const INITIAL_FILTERS: FilterState = {
  search: '',
  gender: 'All',
  categories: [],
  colors: [],
  sizes: [],
  fits: [],
  fabrics: [],
  occasions: [],
  styles: [],
  minPrice: 0,
  maxPrice: DEFAULT_MAX_PRICE,
  inStockOnly: false,
  collection: null,
  sortBy: 'featured',
};
