import React from 'react';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../services/filterEngine';

export const WishlistDrawer: React.FC = () => {
  const {
    wishlist,
    products,
    wishlistOpen,
    setWishlistOpen,
    toggleWishlist,
    addToCart,
    navigateProduct,
  } = useStore();

  const savedProducts = wishlist
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <AnimatePresence>
      {wishlistOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWishlistOpen(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Wishlist"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#F5F2EB]/10 bg-[#141413] text-[#F5F2EB] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F5F2EB]/10 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <Heart className="h-5 w-5 text-[#C8F169]" />
                <h2 className="font-display text-xl font-bold uppercase">Saved</h2>
                <span className="text-[12px] text-[#A6A39B]">({savedProducts.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                aria-label="Close wishlist"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#242424]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {savedProducts.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <Heart className="h-12 w-12 text-[#A6A39B]/40" strokeWidth={1.3} />
                <h3 className="mt-4 font-display text-2xl font-bold uppercase">No Saved Pieces</h3>
                <p className="mt-2 text-[13.5px] text-[#A6A39B]">
                  Tap the heart on any piece to save your favourite drops.
                </p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                {savedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex gap-3.5 rounded-2xl border border-[#F5F2EB]/10 bg-[#1B1B1B] p-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setWishlistOpen(false);
                        navigateProduct(product.slug);
                      }}
                      className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#242424]"
                    >
                      <img src={product.image} alt={product.name} className="h-full w-full object-cover object-top" />
                    </button>
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-display text-[13.5px] font-bold uppercase text-[#F5F2EB]">
                            {product.name}
                          </p>
                          <p className="text-[12.5px] font-bold text-[#C8F169]">{formatINR(product.price)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          aria-label="Remove from wishlist"
                          className="p-1 text-[#A6A39B] hover:text-[#C8F169]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart(product.id, product.sizes[1] || product.sizes[0], product.primaryColor, 1)
                        }
                        className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#C8F169] py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#111111]"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Move to Bag
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
