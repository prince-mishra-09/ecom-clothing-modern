import { DEFAULT_MAX_PRICE, FilterState, Product } from '../types/store';

export function filterAndSortProducts(products: Product[], filters: FilterState): Product[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (query) {
      const searchable = [
        product.name,
        product.subtitle,
        product.category,
        product.gender,
        product.description,
        product.fabric,
        product.fabricTag,
        product.gsm || '',
        product.fit,
        ...product.style,
        ...product.occasion,
        ...product.collections,
        ...product.colors.map((c) => c.name),
      ]
        .join(' ')
        .toLowerCase();
      const tokens = query.split(/\s+/).filter(Boolean);
      if (!tokens.every((tok) => searchable.includes(tok))) return false;
    }

    if (filters.gender !== 'All') {
      if (product.gender !== 'Unisex' && product.gender !== filters.gender) return false;
    }

    if (filters.categories.length > 0 && !filters.categories.includes(product.category)) {
      return false;
    }

    if (filters.collection && !product.collections.includes(filters.collection)) {
      return false;
    }

    if (product.price < filters.minPrice || product.price > filters.maxPrice) {
      return false;
    }

    if (filters.colors.length > 0) {
      const productColorNames = product.colors.map((c) => c.name.toLowerCase());
      const hasColor = filters.colors.some((wanted) =>
        productColorNames.includes(wanted.toLowerCase())
      );
      if (!hasColor) return false;
    }

    if (filters.sizes.length > 0) {
      if (!filters.sizes.some((sz) => product.sizes.includes(sz))) return false;
    }

    if (filters.fits.length > 0 && !filters.fits.includes(product.fit)) {
      return false;
    }

    if (filters.fabrics.length > 0) {
      const hay = `${product.fabric} ${product.fabricTag}`.toLowerCase();
      if (!filters.fabrics.some((f) => hay.includes(f.toLowerCase()))) return false;
    }

    if (filters.occasions.length > 0) {
      if (!filters.occasions.some((occ) => product.occasion.includes(occ))) return false;
    }

    if (filters.styles.length > 0) {
      const lowerStyles = [...product.style, ...product.occasion].map((s) => s.toLowerCase());
      if (!filters.styles.some((st) => lowerStyles.includes(st.toLowerCase()))) return false;
    }

    if (filters.inStockOnly && product.stockStatus === 'sold_out') {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'newest':
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'bestselling':
      sorted.sort((a, b) => {
        const sA = (a.isBestseller ? 4 : 0) + (a.isTrending ? 2 : 0);
        const sB = (b.isBestseller ? 4 : 0) + (b.isTrending ? 2 : 0);
        return sB - sA;
      });
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => {
        const scoreA = (a.isBestseller ? 3 : 0) + (a.isNew ? 2 : 0) + (a.isTrending ? 1 : 0);
        const scoreB = (b.isBestseller ? 3 : 0) + (b.isNew ? 2 : 0) + (b.isTrending ? 1 : 0);
        return scoreB - scoreA;
      });
      break;
  }

  return sorted;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function countActiveFilters(filters: FilterState): number {
  let count = 0;
  if (filters.search.trim()) count += 1;
  if (filters.gender !== 'All') count += 1;
  count += filters.categories.length;
  count += filters.colors.length;
  count += filters.sizes.length;
  count += filters.fits.length;
  count += filters.fabrics.length;
  count += filters.occasions.length;
  count += filters.styles.length;
  if (filters.minPrice > 0) count += 1;
  if (filters.maxPrice < DEFAULT_MAX_PRICE) count += 1;
  if (filters.inStockOnly) count += 1;
  if (filters.collection) count += 1;
  return count;
}

export function getDiscountPercent(price: number, originalPrice?: number): number | null {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}
