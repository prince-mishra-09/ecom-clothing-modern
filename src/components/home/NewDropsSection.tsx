import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from '../shop/ProductCard';

export const NewDropsSection: React.FC = () => {
  const { products, navigateShop } = useStore();
  const [tab, setTab] = useState<'new' | 'trending' | 'bestsellers'>('new');

  const items = useMemo(() => {
    if (tab === 'new') return products.filter((p) => p.isNew).slice(0, 6);
    if (tab === 'trending') return products.filter((p) => p.isTrending).slice(0, 6);
    return products.filter((p) => p.isBestseller).slice(0, 6);
  }, [products, tab]);

  return (
    <section id="new-drops" className="bg-[#1B1B1B] py-20 sm:py-24 border-b border-[#F5F2EB]/8">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8F169]">
              <span className="h-[1px] w-7 bg-[#C8F169]" />
              Section 01 · Fresh Off The Press
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.03em] text-[#F5F2EB]">
              New <span className="text-[#C8F169]">Drops.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'new', label: 'New Arrivals' },
                { id: 'trending', label: 'Trending' },
                { id: 'bestsellers', label: 'Best Sellers' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-full px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#C8F169] text-[#111111]'
                    : 'border border-[#F5F2EB]/14 bg-[#111111] text-[#A6A39B] hover:text-[#F5F2EB]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Horizontal Showcase */}
        <div className="flex gap-5 overflow-x-auto no-scrollbar pb-4 snap-x snap-mandatory">
          {items.map((product, idx) => (
            <div key={product.id} className="w-[78vw] sm:w-[310px] lg:w-[295px] shrink-0 snap-start">
              <ProductCard product={product} index={idx} />
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={() =>
              navigateShop({
                heading: tab === 'new' ? 'NEW ARRIVALS' : tab === 'trending' ? 'TRENDING DROPS' : 'BEST SELLERS',
                subtitle: 'Every piece opens in interactive 3D.',
                reset: true,
              })
            }
            className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-[#C8F169] hover:text-[#F5F2EB] transition-colors cursor-pointer"
          >
            View All Drops
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
