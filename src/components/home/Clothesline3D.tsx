import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
  Rotate3D,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getDiscountPercent } from '../../services/filterEngine';
import { HangerSvg } from '../ui/HangerSvg';

const SWAY_CLASSES = ['sway-a', 'sway-b', 'sway-c'];

// Real transparent studio cutout garments mapped to each WYBE piece so REAL clothes hang on every hanger
const HANGING_CUTOUTS: Record<string, { src: string; scale?: number; topOffset?: number }> = {
  'royal-blue-boxy-hoodie': { src: '/images/wybe-cutout-hoodie-blue.png', scale: 1.0, topOffset: -22 },
  'black-zipper-boxy-hoodie': { src: '/images/hoodie-black.png', scale: 1.0, topOffset: -22 },
  'grey-dual-zipper-boxy-hoodie': { src: '/images/wybe-cutout-hoodie-grey.png', scale: 1.0, topOffset: -22 },
  'universe-dtg': { src: '/images/wybe-cutout-hoodie-cream.png', scale: 1.0, topOffset: -22 },
  timeless: { src: '/images/shirt-white.png', scale: 0.98, topOffset: -24 },
  butterfly: { src: '/images/tee-black.png', scale: 0.94, topOffset: -22 },
  'wybe-banger': { src: '/images/wybe-cutout-waffle-blue.png', scale: 0.98, topOffset: -24 },
  'wybe-plain-black-joggers-nirvana-combo-pack': { src: '/images/wybe-cutout-pink.png', scale: 0.99, topOffset: -22 },
};

export const Clothesline3D: React.FC = () => {
  const { products, navigateProduct, addToCart, reducedMotion } = useStore();

  // Select 8 flagship real WYBE garments across Hoodies, Waffle, Oversized & Co-ords
  const wardrobeItems = useMemo(() => {
    const slugs = [
      'royal-blue-boxy-hoodie',
      'black-zipper-boxy-hoodie',
      'grey-dual-zipper-boxy-hoodie',
      'universe-dtg',
      'timeless',
      'butterfly',
      'wybe-banger',
      'wybe-plain-black-joggers-nirvana-combo-pack',
    ];
    return slugs.map((s) => products.find((p) => p.slug === s)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [products]);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [dragTilt, setDragTilt] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const dragMovedRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [, forceRender] = useState(0);

  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;
  const itemSpacing = isMobile ? 215 : isTablet ? 255 : 285;
  const cardW = isMobile ? 176 : isTablet ? 212 : 236;
  const count = wardrobeItems.length;
  const trackWidth = count * itemSpacing;

  const activeProduct = wardrobeItems[selectedIndex % count] || wardrobeItems[0];

  useEffect(() => {
    setSelectedColor(activeProduct?.colors[0]?.name || activeProduct?.primaryColor || '');
    setSelectedSize(activeProduct?.sizes[Math.min(1, activeProduct.sizes.length - 1)] || 'M');
  }, [activeProduct]);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const pauseTemporarily = useCallback(() => {
    setIsPlaying(false);
    if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => {
      setIsPlaying(true);
    }, 6000);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    };
  }, []);

  // Snap to a specific garment index smoothly
  const snapToIndex = useCallback(
    (idx: number) => {
      const wrapped = ((idx % count) + count) % count;
      setSelectedIndex(wrapped);
      const targetOffset = wrapped * itemSpacing;
      let diff = targetOffset - offsetRef.current;
      if (diff > trackWidth / 2) diff -= trackWidth;
      if (diff < -trackWidth / 2) diff += trackWidth;
      velocityRef.current = diff * 2.8;
      pauseTemporarily();
    },
    [count, itemSpacing, trackWidth, pauseTemporarily]
  );

  // Smooth RAF motion loop with inertia + subtle auto-drift
  useEffect(() => {
    if (trackWidth === 0) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (ts: number) => {
      const dt = Math.min(48, ts - lastTs) / 1000;
      lastTs = ts;

      const autoSpeed = isPlaying && !reducedMotion && !draggingRef.current ? 24 : 0;

      if (!draggingRef.current) {
        if (Math.abs(velocityRef.current) > 2.5) {
          offsetRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.pow(0.06, dt);
          setDragTilt((prev) => prev * 0.85 + Math.max(-7, Math.min(7, velocityRef.current * 0.01)) * 0.15);
        } else {
          velocityRef.current = 0;
          offsetRef.current += autoSpeed * dt;
          setDragTilt((prev) => (Math.abs(prev) < 0.06 ? 0 : prev * 0.85));
        }
      }

      offsetRef.current = ((offsetRef.current % trackWidth) + trackWidth) % trackWidth;

      // Keep active center item synced automatically
      const nearest = Math.round(offsetRef.current / itemSpacing) % count;
      setSelectedIndex((prev) => (prev === nearest ? prev : nearest));

      forceRender((n) => (n + 1) % 100000);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, reducedMotion, trackWidth, itemSpacing, count]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    draggingRef.current = true;
    dragMovedRef.current = false;
    setIsDragging(true);
    pauseTemporarily();
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    lastXRef.current = e.clientX;
    lastTimeRef.current = performance.now();
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) dragMovedRef.current = true;
    offsetRef.current = dragStartOffsetRef.current - dx;

    const now = performance.now();
    const dt = Math.max(8, now - lastTimeRef.current);
    const v = ((lastXRef.current - e.clientX) / dt) * 1000;
    velocityRef.current = v * 0.7;
    setDragTilt(Math.max(-8, Math.min(8, v * 0.01)));
    lastXRef.current = e.clientX;
    lastTimeRef.current = now;
  };

  const endDrag = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    // Gentle snap inertia after release
    velocityRef.current = Math.max(-720, Math.min(720, velocityRef.current));
  };

  // Horizontal wheel/trackpad scrolling
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (!delta) return;
    e.preventDefault();
    pauseTemporarily();
    offsetRef.current += delta * 1.1;
    velocityRef.current = delta * 3.5;
  };

  const getWireY = (ratio: number) => {
    const sag = isMobile ? 22 : 34;
    const base = isMobile ? 46 : 56;
    return base + 4 * sag * ratio * (1 - ratio);
  };

  const stageW = stageRef.current?.clientWidth || viewportWidth;
  const discount = getDiscountPercent(activeProduct.price, activeProduct.originalPrice);

  return (
    <section
      id="wybe-wardrobe"
      aria-label="The WYBE Interactive 3D Wardrobe"
      className="relative py-20 sm:py-24 bg-[#111111] border-b border-[#F5F2EB]/8 overflow-hidden"
    >
      {/* Header */}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8F169]">
            <span className="h-[1px] w-7 bg-[#C8F169]" />
            Section 02 · Interactive Showroom
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.03em] text-[#F5F2EB]">
            The WYBE <span className="text-[#C8F169]">Wardrobe.</span>
          </h2>
          <p className="mt-2 max-w-lg text-[14.5px] text-[#A6A39B]">
            Drag left or right, swipe on mobile, or scroll horizontally across the curved rail to bring any piece into focus.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F2EB]/14 bg-[#1B1B1B] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D8D0C2]">
            <MoveHorizontal className="h-3.5 w-3.5 text-[#C8F169]" />
            Drag · Swipe · Snap
          </span>
        </div>
      </div>

      {/* Curved Dark Studio Wardrobe Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onWheel={handleWheel}
        className={`relative mt-8 wardrobe-stage border-y border-[#F5F2EB]/10 select-none overflow-hidden touch-pan-y ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ height: isMobile ? 515 : isTablet ? 560 : 600, perspective: '1400px' }}
      >
        {/* Brushed Steel Wall Brackets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-[34px] sm:top-[44px] z-20 h-7 w-4 rounded-r bg-gradient-to-b from-[#D8D0C2] via-[#555550] to-[#1A1A18]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-[34px] sm:top-[44px] z-20 h-7 w-4 rounded-l bg-gradient-to-b from-[#D8D0C2] via-[#555550] to-[#1A1A18]"
        />

        {/* Curved Metallic Catenary Clothesline */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[140px] w-full"
        >
          <defs>
            <linearGradient id="wybeRailGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B3B37" />
              <stop offset="28%" stopColor="#A6A39B" />
              <stop offset="50%" stopColor="#F5F2EB" />
              <stop offset="72%" stopColor="#A6A39B" />
              <stop offset="100%" stopColor="#3B3B37" />
            </linearGradient>
          </defs>
          <path
            d={`M0,${isMobile ? 46 : 56} Q720,${isMobile ? 90 : 124} 1440,${isMobile ? 46 : 56}`}
            fill="none"
            stroke="url(#wybeRailGrad)"
            strokeWidth="3.2"
          />
          <path
            d={`M0,${isMobile ? 45 : 55} Q720,${isMobile ? 89 : 123} 1440,${isMobile ? 45 : 55}`}
            fill="none"
            stroke="rgba(200,241,105,0.45)"
            strokeWidth="0.9"
          />
        </svg>

        {/* Hanging Garments */}
        <div className="relative h-full w-full" style={{ transformStyle: 'preserve-3d' }}>
          {wardrobeItems.map((product, idx) => {
            const rawX = idx * itemSpacing - offsetRef.current;
            const halfWrap = trackWidth / 2;
            let dx = rawX % trackWidth;
            if (dx > halfWrap) dx -= trackWidth;
            if (dx < -halfWrap) dx += trackWidth;
            const screenX = stageW / 2 + dx;

            if (screenX < -itemSpacing * 1.4 || screenX > stageW + itemSpacing * 1.4) return null;

            const ratio = Math.max(0, Math.min(1, screenX / Math.max(1, stageW)));
            const norm = (screenX - stageW / 2) / Math.max(300, stageW / 2);
            const absN = Math.min(1.2, Math.abs(norm));
            const isFocused = idx === selectedIndex;

            const scale = isFocused ? 1.05 : Math.max(0.78, 1 - absN * 0.16);
            const rotateY = Math.max(-20, Math.min(20, -norm * 16));
            const translateZ = isFocused ? 80 : -absN * 95;
            const opacity = isFocused ? 1 : Math.max(0.42, 1 - absN * 0.42);
            const zIndex = isFocused ? 40 : Math.round((1 - absN) * 25) + 10;
            const wireY = getWireY(ratio);
            const swayClass = !reducedMotion && !isDragging ? SWAY_CLASSES[idx % SWAY_CLASSES.length] : '';
            const pctOff = getDiscountPercent(product.price, product.originalPrice);

            return (
              <div
                key={product.id}
                className="absolute top-0 will-change-transform"
                style={{
                  left: screenX,
                  top: wireY - 7,
                  width: cardW,
                  marginLeft: -cardW / 2,
                  zIndex,
                  opacity,
                  transform: `translate3d(0,0,${translateZ}px) rotateY(${isFocused ? 0 : rotateY}deg) scale(${scale})`,
                  transition: isDragging
                    ? 'none'
                    : 'transform 0.36s cubic-bezier(0.22,1,0.36,1), opacity 0.3s ease',
                }}
              >
                <div
                  style={{
                    transformOrigin: '50% 6px',
                    transform: `rotate(${dragTilt * (idx % 2 === 0 ? 1 : 0.8)}deg)`,
                    transition: isDragging ? 'transform 0.08s linear' : 'transform 0.55s cubic-bezier(0.22,1,0.36,1)',
                  }}
                >
                  <div className={swayClass} style={{ animationDelay: `${-idx * 0.8}s` }}>
                    <button
                      type="button"
                      onClick={() => {
                        if (dragMovedRef.current) return;
                        if (isFocused) {
                          navigateProduct(product.slug);
                        } else {
                          snapToIndex(idx);
                        }
                      }}
                      aria-label={`${product.name} — ${formatINR(product.price)}`}
                      className="group relative flex w-full flex-col items-center cursor-pointer focus:outline-none"
                    >
                      {/* Sleek Dark Hanger */}
                      <HangerSvg className="relative z-10 w-[56%] max-w-[132px] drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]" />

                      {/* Actual Transparent Cutout Garment Hanging Directly Off Hanger */}
                      <div
                        className="relative z-20 flex w-full items-start justify-center"
                        style={{
                          marginTop: HANGING_CUTOUTS[product.slug]?.topOffset ?? -22,
                          transformOrigin: 'top center',
                          transform: `scale(${HANGING_CUTOUTS[product.slug]?.scale ?? 1})`,
                        }}
                      >
                        <img
                          src={HANGING_CUTOUTS[product.slug]?.src || '/images/hoodie-black.png'}
                          alt={product.name}
                          draggable={false}
                          loading="eager"
                          className="h-[245px] sm:h-[285px] lg:h-[310px] w-full object-contain object-top transition-all duration-300"
                          style={{
                            filter: isFocused
                              ? 'drop-shadow(0 24px 32px rgba(0,0,0,0.85)) drop-shadow(0 0 18px rgba(200,241,105,0.22))'
                              : 'drop-shadow(0 18px 24px rgba(0,0,0,0.72))',
                          }}
                        />

                        {pctOff && (
                          <span className="absolute right-3 top-6 rounded-full bg-[#C8F169] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[#111111] shadow-md">
                            -{pctOff}%
                          </span>
                        )}
                      </div>

                      {/* Minimal Hanging Paper-Style Dark Tag */}
                      <div
                        className={`relative z-30 mt-2 w-[90%] rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-300 ${
                          isFocused
                            ? 'border-[#C8F169]/65 bg-[#1B1B1B]/95 shadow-[0_14px_30px_rgba(0,0,0,0.55)] -translate-y-0.5'
                            : 'border-[#F5F2EB]/12 bg-[#1B1B1B]/80 backdrop-blur-sm'
                        }`}
                      >
                        <p className="truncate font-display text-[12px] font-bold uppercase tracking-[0.04em] text-[#F5F2EB]">
                          {product.name}
                        </p>
                        <div className="mt-0.5 flex items-center justify-between gap-2">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-[12.5px] font-bold text-[#C8F169]">
                              {formatINR(product.price)}
                            </span>
                            {product.originalPrice && (
                              <span className="text-[10px] text-[#A6A39B] line-through">
                                {formatINR(product.originalPrice)}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D8D0C2]">
                            3D →
                          </span>
                        </div>
                      </div>

                      {/* Ambient Ground Shadow */}
                      <div
                        aria-hidden="true"
                        className="mt-3 h-3 w-[60%] rounded-full bg-black/65 blur-[9px]"
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Arrow Controls */}
        <button
          type="button"
          aria-label="Previous hanging garment"
          onClick={() => snapToIndex(selectedIndex - 1)}
          className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-[#F5F2EB]/18 bg-[#111111]/85 text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169] backdrop-blur-md transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Next hanging garment"
          onClick={() => snapToIndex(selectedIndex + 1)}
          className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-[#F5F2EB]/18 bg-[#111111]/85 text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169] backdrop-blur-md transition-colors"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Selected Garment Interactive Preview Panel */}
      {activeProduct && (
        <div className="mx-auto mt-6 max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-5 rounded-[24px] border border-[#F5F2EB]/12 bg-[#1B1B1B] p-5 sm:p-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 flex items-center gap-4 min-w-0">
              <img
                src={activeProduct.image}
                alt={activeProduct.name}
                className="h-20 w-16 shrink-0 rounded-xl object-cover border border-[#F5F2EB]/10"
              />
              <div className="min-w-0">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#C8F169]">
                  {activeProduct.category} {activeProduct.gsm ? `· ${activeProduct.gsm}` : ''}
                </p>
                <h3 className="truncate font-display text-lg sm:text-xl font-bold uppercase text-[#F5F2EB]">
                  {activeProduct.name}
                </h3>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="text-[16px] font-bold text-[#C8F169]">
                    {formatINR(activeProduct.price)}
                  </span>
                  {activeProduct.originalPrice && (
                    <span className="text-[13px] text-[#A6A39B] line-through">
                      {formatINR(activeProduct.originalPrice)}
                    </span>
                  )}
                  {discount && (
                    <span className="rounded-full bg-[#C8F169]/15 px-2 py-0.5 text-[10px] font-bold text-[#C8F169]">
                      -{discount}%
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-wrap items-center gap-4">
              {/* Colours */}
              <div className="flex items-center gap-1.5">
                {activeProduct.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    title={c.name}
                    onClick={() => setSelectedColor(c.name)}
                    className={`h-6 w-6 rounded-full border transition-transform ${
                      selectedColor === c.name
                        ? 'scale-110 border-[#C8F169] ring-2 ring-[#C8F169]/30'
                        : 'border-[#F5F2EB]/30'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>

              {/* Sizes */}
              <div className="flex flex-wrap gap-1.5">
                {activeProduct.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`h-8 min-w-[36px] rounded-lg border px-2 text-[11px] font-semibold transition-colors ${
                      selectedSize === sz
                        ? 'border-[#C8F169] bg-[#C8F169] text-[#111111]'
                        : 'border-[#F5F2EB]/15 bg-[#242424] text-[#F5F2EB] hover:border-[#F5F2EB]/40'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 flex flex-wrap sm:flex-nowrap gap-2.5">
              <button
                type="button"
                onClick={() => navigateProduct(activeProduct.slug)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#F5F2EB]/22 bg-[#242424] px-4 py-3 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Rotate3D className="h-3.5 w-3.5" />
                View 3D
              </button>
              <button
                type="button"
                onClick={() =>
                  addToCart(
                    activeProduct.id,
                    selectedSize,
                    selectedColor || activeProduct.primaryColor,
                    1
                  )
                }
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#C8F169] px-4 py-3 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#111111] hover:bg-[#D9FA82] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
