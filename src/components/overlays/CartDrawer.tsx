import React, { useState } from 'react';
import { ArrowRight, ExternalLink, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../services/filterEngine';
import { WYBE_BRAND } from '../../data/wybeData';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    products,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    cartSavings,
    updateCartQuantity,
    removeFromCart,
    navigateProduct,
  } = useStore();
  const [paymentMode, setPaymentMode] = useState<'prepaid' | 'cod'>('prepaid');

  const shippingFee = paymentMode === 'cod' && cart.length > 0 ? 100 : 0;
  const total = cartSubtotal + shippingFee;

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#F5F2EB]/10 bg-[#141413] text-[#F5F2EB] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F5F2EB]/10 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#C8F169]" />
                <h2 className="font-display text-xl font-bold uppercase">Your Bag</h2>
                <span className="text-[12px] text-[#A6A39B]">
                  ({cart.reduce((s, i) => s + i.quantity, 0)})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#242424]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <ShoppingBag className="h-12 w-12 text-[#A6A39B]/40" strokeWidth={1.3} />
                <h3 className="mt-4 font-display text-2xl font-bold uppercase">Bag Is Empty</h3>
                <p className="mt-2 text-[13.5px] text-[#A6A39B]">
                  Explore the 3D wardrobe or open any drop in 3D to add pieces.
                </p>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="mt-6 rounded-full bg-[#C8F169] px-7 py-3 text-[12px] font-bold uppercase tracking-[0.14em] text-[#111111]"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="border-b border-[#F5F2EB]/8 bg-[#1B1B1B] px-6 py-2.5 text-[11.5px] font-medium text-[#C8F169]">
                  ✓ FREE Shipping on all prepaid orders across India
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                  {cart.map((item) => {
                    const product = products.find((p) => p.id === item.productId);
                    if (!product) return null;
                    return (
                      <div
                        key={`${item.productId}-${item.size}-${item.color}`}
                        className="flex gap-3.5 rounded-2xl border border-[#F5F2EB]/10 bg-[#1B1B1B] p-3"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setCartOpen(false);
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
                              <p className="mt-0.5 text-[11.5px] text-[#A6A39B]">
                                {item.color} · Size {item.size}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId, item.size, item.color)}
                              aria-label="Remove item"
                              className="p-1 text-[#A6A39B] hover:text-[#C8F169]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border border-[#F5F2EB]/14 bg-[#111111]">
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQuantity(item.productId, item.size, item.color, item.quantity - 1)
                                }
                                className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#242424]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-[12px] font-bold">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQuantity(item.productId, item.size, item.color, item.quantity + 1)
                                }
                                className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#242424]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-[14px] font-bold text-[#C8F169]">
                              {formatINR(product.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-[#F5F2EB]/10 bg-[#1B1B1B] px-6 py-5 space-y-4">
                  {/* Payment Mode Switcher reflecting official WYBE shipping policy */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMode('prepaid')}
                      className={`rounded-xl border px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em] ${
                        paymentMode === 'prepaid'
                          ? 'border-[#C8F169] bg-[#C8F169]/14 text-[#C8F169]'
                          : 'border-[#F5F2EB]/14 bg-[#111111] text-[#A6A39B]'
                      }`}
                    >
                      Prepaid · Free Ship
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMode('cod')}
                      className={`rounded-xl border px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em] ${
                        paymentMode === 'cod'
                          ? 'border-[#C8F169] bg-[#C8F169]/14 text-[#C8F169]'
                          : 'border-[#F5F2EB]/14 bg-[#111111] text-[#A6A39B]'
                      }`}
                    >
                      COD · +₹100 Fee
                    </button>
                  </div>

                  <div className="space-y-1.5 text-[13px]">
                    <div className="flex justify-between text-[#A6A39B]">
                      <span>Subtotal</span>
                      <span>{formatINR(cartSubtotal)}</span>
                    </div>
                    {cartSavings > 0 && (
                      <div className="flex justify-between text-[#C8F169]">
                        <span>Discount Savings</span>
                        <span>−{formatINR(cartSavings)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#A6A39B]">
                      <span>{paymentMode === 'cod' ? 'COD Handling Fee' : 'Shipping (Prepaid)'}</span>
                      <span>{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</span>
                    </div>
                    <div className="flex justify-between border-t border-[#F5F2EB]/10 pt-2.5 text-[16px] font-bold text-[#F5F2EB]">
                      <span>Total</span>
                      <span className="text-[#C8F169]">{formatINR(total)}</span>
                    </div>
                  </div>

                  <a
                    href={WYBE_BRAND.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C8F169] py-4 text-[12.5px] font-bold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#D9FA82] transition-colors"
                  >
                    Checkout on WYBE Store
                    <ExternalLink className="h-4 w-4" />
                    <ArrowRight className="h-3.5 w-3.5 hidden" />
                  </a>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
