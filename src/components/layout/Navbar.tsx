import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { EXTRA_COLLECTIONS, MEN_COLLECTIONS, WOMEN_COLLECTIONS } from '../../data/wybeData';
import { useStore } from '../../context/StoreContext';

export const Navbar: React.FC = () => {
  const {
    route,
    navigateHome,
    navigateShop,
    cartCount,
    wishlist,
    setCartOpen,
    setWishlistOpen,
    setSearchOpen,
    setAccountOpen,
    setAiOpen,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [megaMenu, setMegaMenu] = useState<'men' | 'women' | 'collections' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<'men' | 'women' | null>('men');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openCollection = (label: string, collection: string, gender: 'All' | 'Men' | 'Women' = 'All') => {
    navigateShop({ heading: label.toUpperCase(), collection, gender, reset: true });
    setMegaMenu(null);
    setMobileOpen(false);
  };

  const scrollToAbout = () => {
    setMegaMenu(null);
    setMobileOpen(false);
    if (route.view !== 'home') {
      navigateHome();
      setTimeout(() => document.getElementById('about-wybe')?.scrollIntoView({ behavior: 'smooth' }), 260);
    } else {
      document.getElementById('about-wybe')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        onMouseLeave={() => setMegaMenu(null)}
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled || route.view !== 'home' || megaMenu
            ? 'bg-[#111111]/95 backdrop-blur-md border-b border-[#F5F2EB]/10 py-3.5'
            : 'bg-[#111111]/55 backdrop-blur-sm border-b border-transparent py-4'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
          {/* Left: Mobile Trigger + Bold WYBE Wordmark */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#F5F2EB] hover:bg-[#242424] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={navigateHome}
              className="flex items-center gap-2 text-left cursor-pointer"
            >
              <span className="font-display text-[24px] sm:text-[26px] font-bold uppercase tracking-[-0.04em] text-[#F5F2EB] leading-none">
                WYBE<span className="text-[#C8F169]">.</span>
              </span>
            </button>
          </div>

          {/* Center: Desktop Mega Menu Links */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-8">
            <div onMouseEnter={() => setMegaMenu('men')}>
              <button
                type="button"
                onClick={() => openCollection('MEN', '', 'Men')}
                className={`flex items-center gap-1 py-1 text-[12px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                  megaMenu === 'men' ? 'text-[#C8F169]' : 'text-[#F5F2EB]/85 hover:text-[#C8F169]'
                }`}
              >
                MEN <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <div onMouseEnter={() => setMegaMenu('women')}>
              <button
                type="button"
                onClick={() => openCollection('WOMEN', '', 'Women')}
                className={`flex items-center gap-1 py-1 text-[12px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                  megaMenu === 'women' ? 'text-[#C8F169]' : 'text-[#F5F2EB]/85 hover:text-[#C8F169]'
                }`}
              >
                WOMEN <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onMouseEnter={() => setMegaMenu(null)}
              onClick={() => openCollection('NEW ARRIVALS', 'New Arrivals', 'All')}
              className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#F5F2EB]/85 hover:text-[#C8F169] transition-colors cursor-pointer"
            >
              New Arrivals
            </button>

            <div onMouseEnter={() => setMegaMenu('collections')}>
              <button
                type="button"
                onClick={() => navigateShop({ heading: 'ALL COLLECTIONS', reset: true })}
                className={`flex items-center gap-1 py-1 text-[12px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                  megaMenu === 'collections' ? 'text-[#C8F169]' : 'text-[#F5F2EB]/85 hover:text-[#C8F169]'
                }`}
              >
                Collections <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onMouseEnter={() => setMegaMenu(null)}
              onClick={scrollToAbout}
              className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#F5F2EB]/85 hover:text-[#C8F169] transition-colors cursor-pointer"
            >
              About
            </button>
          </nav>

          {/* Right: Icons */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              aria-label="Open WYBE AI Stylist"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#C8F169]/35 bg-[#1B1B1B] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#C8F169] hover:bg-[#C8F169] hover:text-[#111111] transition-colors mr-1 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Stylist
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search WYBE"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#F5F2EB] hover:bg-[#242424] hover:text-[#C8F169] transition-colors"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`Wishlist (${wishlist.length})`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#F5F2EB] hover:bg-[#242424] hover:text-[#C8F169] transition-colors"
            >
              <Heart className="h-[18px] w-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C8F169] px-1 text-[10px] font-bold text-[#111111]">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              aria-label="Account"
              className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full text-[#F5F2EB] hover:bg-[#242424] hover:text-[#C8F169] transition-colors"
            >
              <User className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#F5F2EB] hover:bg-[#242424] hover:text-[#C8F169] transition-colors"
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              {cartCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C8F169] px-1 text-[10px] font-bold text-[#111111]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu Panel */}
        <AnimatePresence>
          {megaMenu && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="hidden lg:block border-t border-[#F5F2EB]/10 bg-[#141413] px-12 py-8"
            >
              <div className="mx-auto max-w-[1320px]">
                {megaMenu === 'men' && (
                  <div className="grid grid-cols-12 gap-8">
                    <div className="col-span-3">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#C8F169]">
                        Department
                      </p>
                      <h3 className="mt-2 font-display text-3xl font-bold uppercase text-[#F5F2EB]">
                        Men&apos;s Edit
                      </h3>
                      <p className="mt-2 text-[13px] text-[#A6A39B]">
                        Heavyweight hoodies, waffle archive, oversized tees, sweatpants &amp; co-ord sets.
                      </p>
                      <button
                        type="button"
                        onClick={() => openCollection('MEN', '', 'Men')}
                        className="mt-4 text-[12px] font-bold uppercase tracking-[0.14em] text-[#C8F169] hover:underline"
                      >
                        Shop All Men →
                      </button>
                    </div>
                    <div className="col-span-9 grid grid-cols-3 gap-2">
                      {MEN_COLLECTIONS.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => openCollection(item.label, item.collection, 'Men')}
                          className="rounded-xl px-4 py-3 text-left text-[13.5px] font-medium text-[#D8D0C2] hover:bg-[#242424] hover:text-[#C8F169] transition-colors cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {megaMenu === 'women' && (
                  <div className="grid grid-cols-12 gap-8">
                    <div className="col-span-3">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#C8F169]">
                        Department
                      </p>
                      <h3 className="mt-2 font-display text-3xl font-bold uppercase text-[#F5F2EB]">
                        Women&apos;s Edit
                      </h3>
                      <p className="mt-2 text-[13px] text-[#A6A39B]">
                        Hoodies Her, oversized tees, baby tees, full sleeve crop tops &amp; striped shirts.
                      </p>
                      <button
                        type="button"
                        onClick={() => openCollection('WOMEN', '', 'Women')}
                        className="mt-4 text-[12px] font-bold uppercase tracking-[0.14em] text-[#C8F169] hover:underline"
                      >
                        Shop All Women →
                      </button>
                    </div>
                    <div className="col-span-9 grid grid-cols-3 gap-2">
                      {WOMEN_COLLECTIONS.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => openCollection(item.label, item.collection, 'Women')}
                          className="rounded-xl px-4 py-3 text-left text-[13.5px] font-medium text-[#D8D0C2] hover:bg-[#242424] hover:text-[#C8F169] transition-colors cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {megaMenu === 'collections' && (
                  <div className="grid grid-cols-5 gap-3">
                    {EXTRA_COLLECTIONS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => openCollection(item.label, item.collection, 'All')}
                        className="rounded-2xl border border-[#F5F2EB]/10 bg-[#1B1B1B] p-5 text-left hover:border-[#C8F169] transition-colors cursor-pointer"
                      >
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8F169]">
                          Collection
                        </p>
                        <p className="mt-2 font-display text-lg font-bold uppercase text-[#F5F2EB]">
                          {item.label}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/75 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[86%] max-w-sm flex-col bg-[#111111] border-r border-[#F5F2EB]/10 lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#F5F2EB]/10 px-6 py-5">
                <span className="font-display text-2xl font-bold uppercase tracking-[-0.04em] text-[#F5F2EB]">
                  WYBE<span className="text-[#C8F169]">.</span>
                </span>
                <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <X className="h-5 w-5 text-[#F5F2EB]" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6 space-y-4">
                {/* Men Accordion */}
                <div className="border-b border-[#F5F2EB]/10 pb-3">
                  <button
                    type="button"
                    onClick={() => setMobileSection(mobileSection === 'men' ? null : 'men')}
                    className="flex w-full items-center justify-between py-2 font-display text-xl font-bold uppercase text-[#F5F2EB]"
                  >
                    Men
                    <ChevronDown className={`h-4 w-4 transition-transform ${mobileSection === 'men' ? 'rotate-180 text-[#C8F169]' : ''}`} />
                  </button>
                  {mobileSection === 'men' && (
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {MEN_COLLECTIONS.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => openCollection(item.label, item.collection, 'Men')}
                          className="rounded-lg bg-[#1B1B1B] px-3 py-2 text-left text-[12px] text-[#D8D0C2]"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Women Accordion */}
                <div className="border-b border-[#F5F2EB]/10 pb-3">
                  <button
                    type="button"
                    onClick={() => setMobileSection(mobileSection === 'women' ? null : 'women')}
                    className="flex w-full items-center justify-between py-2 font-display text-xl font-bold uppercase text-[#F5F2EB]"
                  >
                    Women
                    <ChevronDown className={`h-4 w-4 transition-transform ${mobileSection === 'women' ? 'rotate-180 text-[#C8F169]' : ''}`} />
                  </button>
                  {mobileSection === 'women' && (
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {WOMEN_COLLECTIONS.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => openCollection(item.label, item.collection, 'Women')}
                          className="rounded-lg bg-[#1B1B1B] px-3 py-2 text-left text-[12px] text-[#D8D0C2]"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => openCollection('NEW ARRIVALS', 'New Arrivals', 'All')}
                  className="block w-full py-2 text-left font-display text-xl font-bold uppercase text-[#F5F2EB]"
                >
                  New Arrivals
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigateShop({ heading: 'ALL COLLECTIONS', reset: true });
                    setMobileOpen(false);
                  }}
                  className="block w-full py-2 text-left font-display text-xl font-bold uppercase text-[#F5F2EB]"
                >
                  Shop All
                </button>
                <button
                  type="button"
                  onClick={scrollToAbout}
                  className="block w-full py-2 text-left font-display text-xl font-bold uppercase text-[#F5F2EB]"
                >
                  About WYBE
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setAiOpen(true);
                  }}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#C8F169] py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#111111]"
                >
                  <Sparkles className="h-4 w-4" />
                  WYBE AI Style Engine
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
