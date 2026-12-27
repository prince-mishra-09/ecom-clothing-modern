import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, MoveHorizontal, Rotate3D } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../services/filterEngine';
import { detectWebGLSupport } from '../../hooks/useModelAvailability';
import type { HeroGarmentSlot } from './Hero3DCanvas';
import { getArtworkSpecForProduct } from '../../services/garmentArtwork';

const LazyHero3DCanvas = lazy(() => import('./Hero3DCanvas'));

export const HeroSection: React.FC = () => {
  const { products, navigateShop, navigateProduct, reducedMotion } = useStore();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [dragYaw, setDragYaw] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [webglOk, setWebglOk] = useState(true);
  const dragStartRef = useRef<{ x: number; yaw: number } | null>(null);

  useEffect(() => {
    setWebglOk(detectWebGLSupport());
  }, []);

  // Build 3 distinct Hero compositions: ALWAYS 1 Hoodie (with Design) + 1 Shirt + 1 T-Shirt (with Text!)
  const heroDrops = useMemo(() => {
    const bySlug = (slug: string) => products.find((p) => p.slug === slug) || products[0];
    const makeSlot = (
      p: (typeof products)[number],
      kind: 'hoodie' | 'shirt' | 'tee',
      customArtwork?: HeroGarmentSlot['artwork']
    ): HeroGarmentSlot => ({
      slug: p.slug,
      name: p.name,
      kind,
      colorHex: p.colors[0]?.hex || '#1A1A19',
      price: p.price,
      image: p.image,
      artwork:
        customArtwork || getArtworkSpecForProduct(p.slug, p.name, p.colors[0]?.hex || '#1A1A19'),
    });

    return [
      {
        label: 'DROP 01 · HOODIE · SHIRT · TEE',
        trio: [
          makeSlot(bySlug('royal-blue-boxy-hoodie'), 'hoodie', {
            headline: 'WYBE',
            subline: '360 GSM BOXY HOODIE',
            tag: 'EST. INDIA',
            motif: 'orbit',
            inkColor: '#F5F2EB',
            accentColor: '#C8F169',
          }),
          makeSlot(bySlug('men-shirt'), 'shirt'),
          makeSlot(bySlug('butterfly'), 'tee', {
            headline: 'WEAR\nYOUR VIBE.',
            subline: 'WYBE · 240 GSM',
            tag: 'DROP 09',
            motif: 'minimal',
            inkColor: '#F5F2EB',
            accentColor: '#C8F169',
          }),
        ] as [HeroGarmentSlot, HeroGarmentSlot, HeroGarmentSlot],
      },
      {
        label: 'DROP 02 · UNIVERSE · WAFFLE · 911',
        trio: [
          makeSlot(bySlug('universe-dtg'), 'hoodie', {
            headline: 'UNIVERSE',
            subline: 'LIMITED DROP',
            motif: 'orbit',
            inkColor: '#151513',
            accentColor: '#2349A8',
          }),
          makeSlot(bySlug('wybe-banger'), 'shirt'),
          makeSlot(bySlug('porsche-boxy-fit-tee'), 'tee', {
            headline: '911 GT',
            subline: 'WYBE MOTORSPORT',
            motif: 'car',
            inkColor: '#F5F2EB',
            accentColor: '#C8F169',
          }),
        ] as [HeroGarmentSlot, HeroGarmentSlot, HeroGarmentSlot],
      },
      {
        label: 'DROP 03 · ZIP HOODIE · WAFFLE · TERRY',
        trio: [
          makeSlot(bySlug('withlove'), 'hoodie', {
            headline: 'WITH LOVE',
            subline: 'DUAL ZIPPER · WYBE',
            motif: 'heart',
            inkColor: '#F5F2EB',
            accentColor: '#E892A2',
          }),
          makeSlot(bySlug('timeless'), 'shirt'),
          makeSlot(bySlug('unisex-terry-oversized-tee-15'), 'tee', {
            headline: 'GAME\nOVER.',
            subline: 'WYBE 240 GSM',
            tag: 'STREETWEAR',
            motif: 'minimal',
            inkColor: '#151513',
            accentColor: '#111111',
          }),
        ] as [HeroGarmentSlot, HeroGarmentSlot, HeroGarmentSlot],
      },
    ];
  }, [products]);

  // Subtle automatic scene cycling (pauses while dragging or reduced motion)
  useEffect(() => {
    if (reducedMotion || dragging) return;
    const id = window.setInterval(() => {
      setSceneIndex((i) => (i + 1) % heroDrops.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [heroDrops.length, reducedMotion, dragging]);

  const activeDrop = heroDrops[sceneIndex];
  const centerProduct = activeDrop.trio[0];

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    dragStartRef.current = { x: e.clientX, yaw: dragYaw };
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    setDragYaw(Math.max(-2.4, Math.min(2.4, dragStartRef.current.yaw + dx * 0.008)));
  };
  const endDrag = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  return (
    <section
      aria-label="WYBE 3D Streetwear Hero"
      className="relative min-h-[100svh] w-full overflow-hidden showroom-radial pt-20 pb-10 sm:pt-24 flex flex-col justify-between"
    >
      {/* Subtle architectural background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'linear-gradient(#F5F2EB 1px, transparent 1px), linear-gradient(90deg, #F5F2EB 1px, transparent 1px)',
          backgroundSize: '84px 84px',
        }}
      />

      {/* Giant subtle background display wordmark for luxury editorial depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center overflow-hidden select-none"
      >
        <span className="font-display text-[26vw] font-bold uppercase tracking-[-0.06em] text-[#F5F2EB]/[0.028] leading-none">
          WYBE
        </span>
      </div>

      {/* Main Grid: Copy Left / Interactive 3D Three-Garment Stage Right-Center */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 items-center gap-8 px-5 sm:px-8 lg:px-12 lg:grid-cols-12">
        {/* Left Editorial Typography */}
        <div className="lg:col-span-5 order-2 lg:order-1 pb-4 lg:pb-0 min-w-0 w-full">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F5F2EB]/14 bg-[#1B1B1B]/90 px-3.5 py-1.5 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8F169]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D8D0C2]">
                {activeDrop.label}
              </span>
            </div>

            <h1 className="mt-5 font-display text-[48px] sm:text-[64px] lg:text-[76px] font-bold uppercase leading-[0.94] tracking-[-0.04em] text-[#F5F2EB]">
              WEAR
              <br />
              YOUR
              <br />
              <span className="text-[#C8F169]">VIBE.</span>
            </h1>

            <p className="mt-5 max-w-md text-[15.5px] sm:text-[17px] leading-relaxed text-[#A6A39B]">
              Streetwear that speaks before you do.
              <span className="block mt-1 text-[#D8D0C2]/80 text-[14px]">
                Premium streetwear for the bold generation. Designed to stand out.
              </span>
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() =>
                  navigateShop({
                    heading: 'THE COLLECTION',
                    subtitle: 'Explore the complete WYBE Clothing lineup in 3D.',
                    reset: true,
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C8F169] px-7 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#D9FA82] transition-colors cursor-pointer"
              >
                Explore Collection
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('new-drops');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#F5F2EB]/22 bg-[#1B1B1B]/70 px-6 py-3.5 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169] transition-colors cursor-pointer"
              >
                Discover The Drop
              </button>
            </div>

            {/* Dedicated MEN / WOMEN quick buttons */}
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  navigateShop({
                    heading: 'MEN',
                    subtitle: 'Hoodies, Waffle Archive, Oversized Tees, Shirts, Sweatpants & Cord Sets.',
                    gender: 'Men',
                    reset: true,
                  })
                }
                className="rounded-full border border-[#F5F2EB]/14 bg-[#1B1B1B] px-5 py-2 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169] transition-colors"
              >
                Shop Men →
              </button>
              <button
                type="button"
                onClick={() =>
                  navigateShop({
                    heading: 'WOMEN',
                    subtitle: 'Hoodies Her, Oversized Tees, Baby Tees, Full Sleeve Crop Tops & Shirts.',
                    gender: 'Women',
                    reset: true,
                  })
                }
                className="rounded-full border border-[#F5F2EB]/14 bg-[#1B1B1B] px-5 py-2 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169] transition-colors"
              >
                Shop Women →
              </button>
            </div>
          </motion.div>
        </div>

        {/* Right / Center: Interactive 3-Garment Three.js 3D Stage */}
        <div className="lg:col-span-7 order-1 lg:order-2 relative min-w-0 w-full">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={endDrag}
            className={`relative h-[380px] sm:h-[480px] lg:h-[620px] w-full select-none ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{ touchAction: 'pan-y' }}
          >
            {webglOk ? (
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#F5F2EB]/12 bg-[#1B1B1B]/90 px-4 py-2 text-[12px] text-[#A6A39B]">
                      <span className="h-3 w-3 rounded-full border-2 border-[#C8F169] border-t-transparent animate-spin" />
                      <span>Initializing 3D Showroom...</span>
                    </div>
                  </div>
                }
              >
                <LazyHero3DCanvas
                  trio={activeDrop.trio}
                  dragYaw={dragYaw}
                  onError={() => setWebglOk(false)}
                />
              </Suspense>
            ) : (
              /* Fallback if WebGL disabled */
              <div className="relative flex h-full w-full items-center justify-center gap-4">
                <img
                  src={activeDrop.trio[1].image}
                  alt={activeDrop.trio[1].name}
                  className="h-[62%] w-[30%] rounded-2xl object-cover opacity-65 -rotate-6 border border-[#F5F2EB]/10"
                />
                <img
                  src={activeDrop.trio[0].image}
                  alt={activeDrop.trio[0].name}
                  className="h-[82%] w-[40%] rounded-2xl object-cover shadow-2xl border border-[#C8F169]/30 z-10"
                />
                <img
                  src={activeDrop.trio[2].image}
                  alt={activeDrop.trio[2].name}
                  className="h-[62%] w-[30%] rounded-2xl object-cover opacity-65 rotate-6 border border-[#F5F2EB]/10"
                />
              </div>
            )}

            {/* Subtle Drag Hint */}
            <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full border border-[#F5F2EB]/12 bg-[#111111]/75 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A6A39B] backdrop-blur-md whitespace-nowrap">
              <MoveHorizontal className="h-3 w-3 text-[#C8F169]" />
              Drag to rotate 3D trio
            </div>
          </div>

          {/* Floating Active Center Garment Card + Scene Switcher */}
          <div className="relative z-20 mx-auto -mt-4 w-full max-w-xl flex items-center justify-between gap-2 sm:gap-3 rounded-2xl border border-[#F5F2EB]/12 bg-[#1B1B1B]/92 p-2.5 sm:p-3.5 backdrop-blur-md shadow-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => navigateProduct(centerProduct.slug)}
              className="flex flex-1 min-w-0 items-center gap-2.5 sm:gap-3 text-left group cursor-pointer"
            >
              <div className="relative h-12 w-10 sm:h-14 sm:w-12 shrink-0 overflow-hidden rounded-xl bg-[#242424]">
                <img
                  src={centerProduct.image}
                  alt={centerProduct.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <Rotate3D className="h-3 w-3 shrink-0 text-[#C8F169]" />
                  <span className="truncate text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.15em] text-[#C8F169]">
                    Featured in 3D
                  </span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={centerProduct.slug}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="truncate font-display text-[13px] sm:text-[14.5px] font-semibold text-[#F5F2EB] group-hover:text-[#C8F169] transition-colors"
                  >
                    {centerProduct.name}
                  </motion.p>
                </AnimatePresence>
                <p className="truncate text-[11.5px] sm:text-[12px] text-[#A6A39B]">
                  {formatINR(centerProduct.price)} · 3D Viewer →
                </p>
              </div>
            </button>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                aria-label="Previous 3D drop trio"
                onClick={() => {
                  setSceneIndex((i) => (i - 1 + heroDrops.length) % heroDrops.length);
                  setDragYaw(0);
                }}
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[#F5F2EB]/15 bg-[#242424] text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169] transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="hidden sm:inline text-[11px] font-mono text-[#A6A39B] px-1">
                0{sceneIndex + 1}/0{heroDrops.length}
              </span>
              <button
                type="button"
                aria-label="Next 3D drop trio"
                onClick={() => {
                  setSceneIndex((i) => (i + 1) % heroDrops.length);
                  setDragYaw(0);
                }}
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[#F5F2EB]/15 bg-[#242424] text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169] transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Ticker Strip */}
      <div className="relative z-10 mt-10 overflow-hidden border-y border-[#F5F2EB]/8 bg-[#1B1B1B]/70 py-3">
        <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D8D0C2]/75">
          {[
            'WYBE — WEAR YOUR VIBE',
            'FREE SHIPPING ON PREPAID ORDERS',
            '360 GSM BOXY HOODIES',
            'WAFFLE ARCHIVE',
            '240 GSM FRENCH TERRY TEES',
            'INTERACTIVE 3D SHOWROOM',
            'SHIPS PAN-INDIA IN 24–48 HRS',
            'WYBE — WEAR YOUR VIBE',
            'FREE SHIPPING ON PREPAID ORDERS',
            '360 GSM BOXY HOODIES',
            'WAFFLE ARCHIVE',
            '240 GSM FRENCH TERRY TEES',
            'INTERACTIVE 3D SHOWROOM',
            'SHIPS PAN-INDIA IN 24–48 HRS',
          ].map((item, i) => (
            <span key={i} className="flex items-center gap-10">
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8F169]" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
