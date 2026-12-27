import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../services/filterEngine';

const SUGGESTIONS = ['Hoodie', 'Waffle', 'Boxy Tee', 'Sweatpants', 'Cord Set', 'Baby Tee', 'Royal Blue'];

export const SearchOverlay: React.FC = () => {
  const { searchOpen, setSearchOpen, products, navigateProduct, updateFilter, navigateShop, setAiOpen } =
    useStore();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter((p) =>
      [p.name, p.subtitle, p.category, p.gender, p.fabric, p.fit, ...p.style, ...p.colors.map((c) => c.name)]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [query, products]);

  const viewAll = () => {
    updateFilter('search', query.trim());
    setSearchOpen(false);
    navigateShop({ heading: query.trim() ? `RESULTS: "${query.trim().toUpperCase()}"` : 'THE COLLECTION' });
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-16 sm:pt-24">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search WYBE"
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[24px] border border-[#F5F2EB]/14 bg-[#1B1B1B] text-[#F5F2EB] shadow-2xl"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                viewAll();
              }}
              className="flex items-center gap-3 border-b border-[#F5F2EB]/10 px-6 py-4"
            >
              <Search className="h-5 w-5 text-[#C8F169]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search hoodies, waffle tees, sweatpants, cord sets..."
                className="flex-1 bg-transparent text-[15px] text-[#F5F2EB] placeholder:text-[#A6A39B]/60 focus:outline-none"
              />
              <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search">
                <X className="h-5 w-5 text-[#A6A39B]" />
              </button>
            </form>

            <div className="px-6 py-4">
              <div className="flex flex-wrap gap-2 mb-5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQuery(s)}
                    className="rounded-full border border-[#F5F2EB]/14 bg-[#111111] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#D8D0C2] hover:border-[#C8F169] hover:text-[#C8F169]"
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="max-h-[45vh] overflow-y-auto grid gap-2.5 sm:grid-cols-2">
                {results.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigateProduct(p.slug)}
                    className="flex items-center gap-3 rounded-xl border border-[#F5F2EB]/10 bg-[#111111] p-2.5 text-left hover:border-[#C8F169]/50 transition-colors cursor-pointer"
                  >
                    <img src={p.image} alt={p.name} className="h-14 w-12 rounded-lg object-cover object-top" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[13px] font-bold uppercase text-[#F5F2EB]">{p.name}</p>
                      <p className="text-[11px] text-[#A6A39B]">{p.category}</p>
                      <p className="text-[12px] font-bold text-[#C8F169]">{formatINR(p.price)}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#F5F2EB]/10 bg-[#141413] px-6 py-3.5">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setAiOpen(true);
                }}
                className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#C8F169]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI Style Engine
              </button>
              <button
                type="button"
                onClick={viewAll}
                className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#F5F2EB] hover:text-[#C8F169]"
              >
                View All ({results.length}) <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
