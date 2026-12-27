import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  AiChatMessage,
  AiExtractedPreferences,
  AppRoute,
  CartItem,
  DEFAULT_MAX_PRICE,
  FilterState,
  INITIAL_FILTERS,
  Product,
  ProductReview,
} from '../types/store';
import { PRODUCTS as INITIAL_PRODUCTS } from '../data/products';
import { filterAndSortProducts } from '../services/filterEngine';

export type PolicyModalType = 'shipping' | 'refund' | 'contact' | 'track' | 'terms' | 'privacy' | null;

interface AiFilterState {
  active: boolean;
  explanation: string;
  appliedKeys: Array<keyof AiExtractedPreferences>;
}

interface StoreContextValue {
  products: Product[];
  addReview: (productId: string, review: Omit<ProductReview, 'id' | 'date' | 'verified'>) => void;

  route: AppRoute;
  navigateHome: () => void;
  navigateShop: (options?: {
    heading?: string;
    subtitle?: string;
    collection?: string | null;
    gender?: 'All' | 'Men' | 'Women';
    reset?: boolean;
  }) => void;
  navigateProduct: (slug: string) => void;

  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  updateFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  clearAllFilters: () => void;
  filteredProducts: Product[];

  aiOpen: boolean;
  setAiOpen: (open: boolean) => void;
  aiMessages: AiChatMessage[];
  addAiMessage: (msg: AiChatMessage) => void;
  aiFilterState: AiFilterState;
  applyAiPreferences: (prefs: AiExtractedPreferences, navigateToResults?: boolean) => Product[];
  clearAiFilters: () => void;
  removeAiFilterChip: (categoryKey: string, value?: string) => void;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartSavings: number;
  addToCart: (productId: string, size: string, color: string, quantity?: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  updateCartQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  clearCart: () => void;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  recentlyViewed: string[];

  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  wishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  accountOpen: boolean;
  setAccountOpen: (open: boolean) => void;
  policyModal: PolicyModalType;
  setPolicyModal: (p: PolicyModalType) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  reducedMotion: boolean;
}

const WELCOME_MESSAGE: AiChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hey! I'm the WYBE Style Engine. Tell me your vibe — hoodie, waffle knit, oversized tee, colour, or budget — and I'll dial in the drop live.",
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  isDemo: true,
};

const StoreContext = createContext<StoreContextValue | null>(null);

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [route, setRoute] = useState<AppRoute>({ view: 'home' });
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>([WELCOME_MESSAGE]);
  const [aiFilterState, setAiFilterState] = useState<AiFilterState>({
    active: false,
    explanation: '',
    appliedKeys: [],
  });

  const [cart, setCart] = useState<CartItem[]>(() => loadStorage('wybe_cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadStorage('wybe_wishlist', []));
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    loadStorage('wybe_recent', [])
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [policyModal, setPolicyModal] = useState<PolicyModalType>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('wybe_cart', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('wybe_wishlist', JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('wybe_recent', JSON.stringify(recentlyViewed));
    } catch {}
  }, [recentlyViewed]);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (!hash) {
        setRoute({ view: 'home' });
      } else if (hash === 'shop') {
        setRoute({ view: 'shop' });
      } else if (hash.startsWith('product/')) {
        const slug = hash.replace('product/', '');
        if (slug) {
          setRoute({ view: 'product', slug });
          const matched = INITIAL_PRODUCTS.find((p) => p.slug === slug);
          if (matched) {
            setRecentlyViewed((prev) =>
              [matched.id, ...prev.filter((id) => id !== matched.id)].slice(0, 6)
            );
          }
        }
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const showToast = useCallback((msg: string) => setToast(msg), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const navigateHome = useCallback(() => {
    setRoute({ view: 'home' });
    window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateShop = useCallback(
    (options?: {
      heading?: string;
      subtitle?: string;
      collection?: string | null;
      gender?: 'All' | 'Men' | 'Women';
      reset?: boolean;
    }) => {
      if (options?.reset) {
        setFilters({
          ...INITIAL_FILTERS,
          collection: options.collection ?? null,
          gender: options.gender ?? 'All',
        });
        setAiFilterState({ active: false, explanation: '', appliedKeys: [] });
      } else {
        setFilters((prev) => ({
          ...prev,
          ...(options?.collection !== undefined ? { collection: options.collection } : {}),
          ...(options?.gender !== undefined ? { gender: options.gender } : {}),
        }));
      }
      setRoute({
        view: 'shop',
        heading: options?.heading,
        subtitle: options?.subtitle,
      });
      window.location.hash = 'shop';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const navigateProduct = useCallback(
    (slug: string) => {
      setQuickViewProduct(null);
      setSearchOpen(false);
      const matched = products.find((p) => p.slug === slug);
      if (matched) {
        setRecentlyViewed((prev) =>
          [matched.id, ...prev.filter((id) => id !== matched.id)].slice(0, 6)
        );
      }
      setRoute({ view: 'product', slug });
      window.location.hash = `product/${slug}`;
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [products]
  );

  const updateFilter = useCallback(<K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    setAiFilterState({ active: false, explanation: '', appliedKeys: [] });
    showToast('All filters cleared');
  }, [showToast]);

  const clearAiFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    setAiFilterState({ active: false, explanation: '', appliedKeys: [] });
    showToast('AI filters cleared — showing full drop');
  }, [showToast]);

  const applyAiPreferences = useCallback(
    (prefs: AiExtractedPreferences, navigateToResults = true): Product[] => {
      if (prefs.reset) {
        setFilters(INITIAL_FILTERS);
        setAiFilterState({ active: false, explanation: '', appliedKeys: [] });
        return products;
      }

      const keys: Array<keyof AiExtractedPreferences> = [];
      const nextFilters: FilterState = { ...filters, collection: null, search: '' };
      if (prefs.categories?.length) {
        nextFilters.categories = prefs.categories;
        keys.push('categories');
      }
      if (prefs.colors?.length) {
        nextFilters.colors = prefs.colors;
        keys.push('colors');
      }
      if (prefs.fit?.length) {
        nextFilters.fits = prefs.fit;
        keys.push('fit');
      }
      if (prefs.occasions?.length) {
        nextFilters.occasions = prefs.occasions;
        keys.push('occasions');
      }
      if (prefs.sizes?.length) {
        nextFilters.sizes = prefs.sizes;
        keys.push('sizes');
      }
      if (prefs.minPrice !== undefined) {
        nextFilters.minPrice = prefs.minPrice;
        keys.push('minPrice');
      }
      if (prefs.maxPrice !== undefined) {
        nextFilters.maxPrice = prefs.maxPrice;
        keys.push('maxPrice');
      }

      if (!keys.length) return filterAndSortProducts(products, filters);

      setFilters(nextFilters);
      setAiFilterState({
        active: true,
        explanation: prefs.explanation || 'Filtered live based on your preferences.',
        appliedKeys: Array.from(new Set([...aiFilterState.appliedKeys, ...keys])),
      });

      if (navigateToResults && route.view !== 'shop') {
        setRoute({
          view: 'shop',
          heading: 'CURATED DROP',
          subtitle: 'Live matches filtered by WYBE AI Style Engine.',
        });
        window.location.hash = 'shop';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return filterAndSortProducts(products, nextFilters);
    },
    [filters, products, aiFilterState.appliedKeys, route.view]
  );

  const removeAiFilterChip = useCallback((categoryKey: string, value?: string) => {
    setFilters((prev) => {
      const next = { ...prev };
      if (categoryKey === 'color') next.colors = prev.colors.filter((c) => c !== value);
      if (categoryKey === 'category') next.categories = prev.categories.filter((c) => c !== value);
      if (categoryKey === 'fit') next.fits = prev.fits.filter((f) => f !== value);
      if (categoryKey === 'occasion') next.occasions = prev.occasions.filter((o) => o !== value);
      if (categoryKey === 'fabric') next.fabrics = prev.fabrics.filter((f) => f !== value);
      if (categoryKey === 'size') next.sizes = prev.sizes.filter((s) => s !== value);
      if (categoryKey === 'maxPrice') next.maxPrice = DEFAULT_MAX_PRICE;
      if (categoryKey === 'minPrice') next.minPrice = 0;
      if (categoryKey === 'gender') next.gender = 'All';
      return next;
    });
  }, []);

  const addAiMessage = useCallback((msg: AiChatMessage) => {
    setAiMessages((prev) => [...prev, msg]);
  }, []);

  const filteredProducts = useMemo(() => filterAndSortProducts(products, filters), [products, filters]);

  const addToCart = useCallback(
    (productId: string, size: string, color: string, quantity = 1) => {
      const product = products.find((p) => p.id === productId);
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === productId && i.size === size && i.color === color
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
          return updated;
        }
        return [...prev, { productId, size, color, quantity }];
      });
      if (product) showToast(`Added ${product.name} (${size}) to bag`);
    },
    [products, showToast]
  );

  const removeFromCart = useCallback((productId: string, size: string, color: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.size === size && i.color === color))
    );
  }, []);

  const updateCartQuantity = useCallback(
    (productId: string, size: string, color: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(productId, size, color);
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId && i.size === size && i.color === color
            ? { ...i, quantity }
            : i
        )
      );
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => setCart([]), []);
  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((acc, item) => {
        const product = products.find((p) => p.id === item.productId);
        return acc + (product ? product.price * item.quantity : 0);
      }, 0),
    [cart, products]
  );

  const cartSavings = useMemo(
    () =>
      cart.reduce((acc, item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product || !product.originalPrice || product.originalPrice <= product.price) {
          return acc;
        }
        return acc + (product.originalPrice - product.price) * item.quantity;
      }, 0),
    [cart, products]
  );

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (product) showToast(exists ? 'Removed from wishlist' : `Saved ${product.name}`);
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [products, showToast]
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const addReview = useCallback(
    (productId: string, review: Omit<ProductReview, 'id' | 'date' | 'verified'>) => {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const newRev: ProductReview = {
            ...review,
            id: `rev-${Date.now()}`,
            date: new Date().toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
            verified: false,
          };
          return { ...p, reviews: [newRev, ...p.reviews] };
        })
      );
      showToast('Thank you — your feedback was submitted locally');
    },
    [showToast]
  );

  const value: StoreContextValue = {
    products,
    addReview,
    route,
    navigateHome,
    navigateShop,
    navigateProduct,
    filters,
    setFilters,
    updateFilter,
    clearAllFilters,
    filteredProducts,
    aiOpen,
    setAiOpen,
    aiMessages,
    addAiMessage,
    aiFilterState,
    applyAiPreferences,
    clearAiFilters,
    removeAiFilterChip,
    cart,
    cartCount,
    cartSubtotal,
    cartSavings,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    wishlist,
    toggleWishlist,
    isWishlisted,
    recentlyViewed,
    cartOpen,
    setCartOpen,
    wishlistOpen,
    setWishlistOpen,
    searchOpen,
    setSearchOpen,
    accountOpen,
    setAccountOpen,
    policyModal,
    setPolicyModal,
    quickViewProduct,
    setQuickViewProduct,
    toast,
    showToast,
    reducedMotion,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
