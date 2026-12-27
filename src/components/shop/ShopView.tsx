import React, { useState } from 'react';
import { ArrowLeft, RotateCcw, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ALL_CATEGORIES,
  ALL_COLORS,
  ALL_FITS,
  ALL_SIZES,
  DEFAULT_MAX_PRICE,
  FitType,
  ProductCategory,
  SortOption,
} from '../../types/store';
import { ALL_FABRICS } from '../../data/products';
import { useStore } from '../../context/StoreContext';
import { countActiveFilters, formatINR } from '../../services/filterEngine';
import { ProductCard } from './ProductCard';

export const ShopView: React.FC = () => {
  const {
    route,
    navigateHome,
    filters,
    updateFilter,
    clearAllFilters,
    filteredProducts,
    aiFilterState,
    clearAiFilters,
    removeAiFilterChip,
    setAiOpen,
  } = useStore();

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const heading =
    route.view === 'shop' && route.heading
      ? route.heading
      : filters.collection
      ? filters.collection.toUpperCase()
      : filters.gender !== 'All'
      ? filters.gender.toUpperCase()
      : 'THE COLLECTION';

  const subtitle =
    route.view === 'shop' && route.subtitle
      ? route.subtitle
      : 'Every garment opens in interactive 3D by default.';

  const activeCount = countActiveFilters(filters);

  const toggleArr = <T extends string>(arr: T[], val: T): T[] =>
    arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];

  const chips: Array<{ label: string; key: string; value?: string }> = [];
  if (filters.gender !== 'All') chips.push({ label: filters.gender, key: 'gender' });
  if (filters.collection) chips.push({ label: filters.collection, key: 'collection' });
  filters.categories.forEach((c) => chips.push({ label: c, key: 'category', value: c }));
  filters.colors.forEach((c) => chips.push({ label: c, key: 'color', value: c }));
  filters.fits.forEach((f) => chips.push({ label: f, key: 'fit', value: f }));
  filters.fabrics.forEach((f) => chips.push({ label: f, key: 'fabric', value: f }));
  filters.sizes.forEach((s) => chips.push({ label: `Size ${s}`, key: 'size', value: s }));
  if (filters.maxPrice < DEFAULT_MAX_PRICE) {
    chips.push({ label: `Under ${formatINR(filters.maxPrice)}`, key: 'maxPrice' });
  }
  if (filters.search.trim()) chips.push({ label: `"${filters.search.trim()}"`, key: 'search' });

  const FilterContent = (
    <div className="space-y-6 text-[#F5F2EB]">
      {/* Gender */}
      <div>
        <h3 className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#A6A39B] mb-2.5">
          Department
        </h3>
        <div className="grid grid-cols-3 gap-1.5">
          {(['All', 'Men', 'Women'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => updateFilter('gender', g)}
              className={`rounded-lg border py-2 text-[11.5px] font-bold uppercase tracking-[0.08em] transition-colors ${
                filters.gender === g
                  ? 'border-[#C8F169] bg-[#C8F169] text-[#111111]'
                  : 'border-[#F5F2EB]/12 bg-[#111111] text-[#D8D0C2] hover:border-[#F5F2EB]/35'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#A6A39B] mb-2.5">
          Category
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() =>
                updateFilter('categories', toggleArr<ProductCategory>(filters.categories, cat))
              }
              className={`rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
                filters.categories.includes(cat)
                  ? 'bg-[#C8F169] text-[#111111] font-bold'
                  : 'border border-[#F5F2EB]/12 bg-[#111111] text-[#D8D0C2] hover:border-[#C8F169]/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Max Price */}
      <div>
        <div className="flex justify-between mb-2">
          <h3 className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#A6A39B]">
            Max Price
          </h3>
          <span className="text-[12.5px] font-bold text-[#C8F169]">
            {filters.maxPrice >= DEFAULT_MAX_PRICE ? 'All' : formatINR(filters.maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={800}
          max={DEFAULT_MAX_PRICE}
          step={100}
          value={filters.maxPrice}
          onChange={(e) => updateFilter('maxPrice', Number(e.target.value))}
          className="w-full accent-[#C8F169] cursor-pointer"
        />
      </div>

      {/* Colour */}
      <div>
        <h3 className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#A6A39B] mb-2.5">
          Colour
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {ALL_COLORS.slice(0, 10).map((col) => (
            <button
              key={col.name}
              type="button"
              onClick={() => updateFilter('colors', toggleArr(filters.colors, col.name))}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                filters.colors.includes(col.name)
                  ? 'border-[#C8F169] bg-[#C8F169]/14 text-[#F5F2EB]'
                  : 'border-[#F5F2EB]/12 bg-[#111111] text-[#A6A39B]'
              }`}
            >
              <span
                className="h-3 w-3 rounded-full border border-[#F5F2EB]/25"
                style={{ backgroundColor: col.hex }}
              />
              {col.name}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <h3 className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#A6A39B] mb-2.5">
          Size
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {ALL_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => updateFilter('sizes', toggleArr(filters.sizes, sz))}
              className={`h-9 min-w-[40px] rounded-lg border text-[11.5px] font-bold transition-colors ${
                filters.sizes.includes(sz)
                  ? 'border-[#C8F169] bg-[#C8F169] text-[#111111]'
                  : 'border-[#F5F2EB]/12 bg-[#111111] text-[#D8D0C2]'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Fit */}
      <div>
        <h3 className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#A6A39B] mb-2.5">
          Fit
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {ALL_FITS.map((fit) => (
            <button
              key={fit}
              type="button"
              onClick={() => updateFilter('fits', toggleArr<FitType>(filters.fits, fit))}
              className={`rounded-full px-3 py-1.5 text-[11.5px] transition-colors ${
                filters.fits.includes(fit)
                  ? 'bg-[#C8F169] text-[#111111] font-bold'
                  : 'border border-[#F5F2EB]/12 bg-[#111111] text-[#D8D0C2]'
              }`}
            >
              {fit}
            </button>
          ))}
        </div>
      </div>

      {/* Fabric */}
      <div>
        <h3 className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#A6A39B] mb-2.5">
          Fabric
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {ALL_FABRICS.map((fab) => (
            <button
              key={fab}
              type="button"
              onClick={() => updateFilter('fabrics', toggleArr(filters.fabrics, fab))}
              className={`rounded-full px-3 py-1.5 text-[11.5px] transition-colors ${
                filters.fabrics.includes(fab)
                  ? 'bg-[#C8F169] text-[#111111] font-bold'
                  : 'border border-[#F5F2EB]/12 bg-[#111111] text-[#D8D0C2]'
              }`}
            >
              {fab}
            </button>
          ))}
        </div>
      </div>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#F5F2EB]/20 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <section className="min-h-screen bg-[#111111] pt-24 pb-24 sm:pt-28 text-[#F5F2EB]">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <button
          type="button"
          onClick={navigateHome}
          className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#A6A39B] hover:text-[#C8F169]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to WYBE Home
        </button>

        <div className="mt-5 flex flex-col gap-5 border-b border-[#F5F2EB]/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-[-0.03em] text-[#F5F2EB]">
              {heading}
            </h1>
            <p className="mt-2 text-[14.5px] text-[#A6A39B]">{subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C8F169]/35 bg-[#1B1B1B] px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#C8F169] hover:bg-[#C8F169] hover:text-[#111111] transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Style Filter
            </button>
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F2EB]/18 bg-[#1B1B1B] px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters {activeCount > 0 ? `(${activeCount})` : ''}
            </button>
            <select
              aria-label="Sort products"
              value={filters.sortBy}
              onChange={(e) => updateFilter('sortBy', e.target.value as SortOption)}
              className="rounded-full border border-[#F5F2EB]/18 bg-[#1B1B1B] px-4 py-2.5 text-[12px] font-semibold text-[#F5F2EB] focus:border-[#C8F169] focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="bestselling">Bestselling</option>
            </select>
          </div>
        </div>

        {/* AI Banner */}
        <AnimatePresence>
          {aiFilterState.active && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-5 flex flex-col gap-3 rounded-2xl border border-[#C8F169]/35 bg-[#1B1B1B] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C8F169] text-[#111111]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <p className="text-[13.5px] text-[#F5F2EB]">{aiFilterState.explanation}</p>
              </div>
              <button
                type="button"
                onClick={clearAiFilters}
                className="shrink-0 rounded-full bg-[#C8F169] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#111111]"
              >
                Clear All AI Filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Chips */}
        {chips.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <button
                key={`${c.key}-${c.value || 'x'}`}
                type="button"
                onClick={() => {
                  if (c.key === 'collection') updateFilter('collection', null);
                  else if (c.key === 'search') updateFilter('search', '');
                  else removeAiFilterChip(c.key, c.value);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F2EB]/15 bg-[#1B1B1B] px-3 py-1.5 text-[11.5px] font-medium text-[#D8D0C2] hover:border-[#C8F169]"
              >
                {c.label}
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-28 rounded-[22px] border border-[#F5F2EB]/10 bg-[#1B1B1B] p-6">
              {FilterContent}
            </div>
          </aside>

          <div className="lg:col-span-9">
            <p className="mb-5 text-[12.5px] text-[#A6A39B]">
              Showing <strong className="text-[#F5F2EB]">{filteredProducts.length}</strong> pieces
            </p>
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            ) : (
              <div className="rounded-[24px] border border-dashed border-[#F5F2EB]/18 bg-[#1B1B1B] py-20 px-6 text-center">
                <h2 className="font-display text-2xl font-bold uppercase text-[#F5F2EB]">
                  No Exact Matches
                </h2>
                <p className="mt-2 text-[14px] text-[#A6A39B]">
                  Try relaxing one filter or reset to browse the entire WYBE drop.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-6 rounded-full bg-[#C8F169] px-6 py-3 text-[12px] font-bold uppercase tracking-[0.14em] text-[#111111]"
                >
                  Show All Products
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFilterOpen(false)}
              className="fixed inset-0 z-50 bg-black/70 lg:hidden"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col rounded-t-[26px] border-t border-[#F5F2EB]/12 bg-[#1B1B1B] lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#F5F2EB]/10 px-6 py-4">
                <h2 className="font-display text-lg font-bold uppercase">Filters</h2>
                <button type="button" onClick={() => setMobileFilterOpen(false)} className="p-1.5">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-5">{FilterContent}</div>
              <div className="border-t border-[#F5F2EB]/10 p-4">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-full rounded-full bg-[#C8F169] py-3.5 text-[12.5px] font-bold uppercase tracking-[0.14em] text-[#111111]"
                >
                  View {filteredProducts.length} Results
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
};
