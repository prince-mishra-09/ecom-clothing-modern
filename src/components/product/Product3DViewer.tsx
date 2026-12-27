import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  Box,
  Maximize2,
  Minimize2,
  Move3D,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Product, ProductColor } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { useModelAvailability } from '../../hooks/useModelAvailability';
import type { CameraPreset } from './Product3DCanvas';
import { getArtworkSpecForProduct } from '../../services/garmentArtwork';

const LazyProduct3DCanvas = lazy(() => import('./Product3DCanvas'));

interface Product3DViewerProps {
  product: Product;
  selectedColor?: ProductColor;
  scrollProgress?: number;
  compact?: boolean;
  className?: string;
}

const VIEW_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'back', label: 'Back' },
  { id: 'detail', label: 'Detail' },
];

export const Product3DViewer: React.FC<Product3DViewerProps> = ({
  product,
  selectedColor,
  scrollProgress,
  compact = false,
  className = '',
}) => {
  const { reducedMotion } = useStore();
  const modelConfig = product.model3d;
  const modelStatus = useModelAvailability(modelConfig?.path);
  const [webglFailed, setWebglFailed] = useState(false);

  const [preset, setPreset] = useState<CameraPreset>('front');
  const [presetNonce, setPresetNonce] = useState(0);
  const [autoRotate, setAutoRotate] = useState(!reducedMotion);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Interactive fallback state (e.g. sweatpants awaiting GLB or WebGL off)
  const [fallbackTilt, setFallbackTilt] = useState({ rx: 0, ry: 0 });
  const [fallbackZoom, setFallbackZoom] = useState(1);
  const [draggingFallback, setDraggingFallback] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; ry: number; rx: number } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeColor = selectedColor || product.colors[0];
  const isScrollMode = typeof scrollProgress === 'number';
  const isSweatpants = modelConfig?.kind === 'sweatpants';
  const showRealWebGL =
    !webglFailed &&
    (isSweatpants || (modelStatus === 'available' && Boolean(modelConfig?.path)));

  const artworkSpec = getArtworkSpecForProduct(
    product.slug,
    product.name,
    activeColor?.hex || product.colors[0]?.hex || '#1A1A19'
  );

  useEffect(() => {
    setAutoRotate(!reducedMotion);
    setPreset('front');
    setPresetNonce((n) => n + 1);
    setHasInteracted(false);
    setFallbackTilt({ rx: 0, ry: 0 });
    setFallbackZoom(1);
    setWebglFailed(false);
  }, [product.id, reducedMotion]);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) setIsFullscreen(false);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!isFullscreen) {
      try {
        if (containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        }
        setIsFullscreen(true);
      } catch {
        setIsFullscreen(true);
      }
    } else {
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch {}
      setIsFullscreen(false);
    }
  };

  const handlePresetClick = (nextPreset: CameraPreset) => {
    setPreset(nextPreset);
    setPresetNonce((n) => n + 1);
    setAutoRotate(false);
    setHasInteracted(true);
  };

  const handleResetView = () => {
    setPreset('front');
    setPresetNonce((n) => n + 1);
    setFallbackTilt({ rx: 0, ry: 0 });
    setFallbackZoom(1);
    setAutoRotate(!reducedMotion);
  };

  const onFallbackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isScrollMode) return;
    setDraggingFallback(true);
    setHasInteracted(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, ry: fallbackTilt.ry, rx: fallbackTilt.rx };
  };
  const onFallbackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingFallback || !dragStartRef.current || isScrollMode) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setFallbackTilt({
      ry: Math.max(-26, Math.min(26, dragStartRef.current.ry + dx * 0.16)),
      rx: Math.max(-14, Math.min(14, dragStartRef.current.rx - dy * 0.1)),
    });
  };
  const endFallbackDrag = () => {
    setDraggingFallback(false);
    dragStartRef.current = null;
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden border border-[#F5F2EB]/10 select-none ${
        isFullscreen ? 'fixed inset-0 z-[90] h-screen w-screen rounded-none' : `rounded-[26px] ${className}`
      }`}
      style={{
        background:
          'radial-gradient(ellipse 72% 58% at 50% 24%, #262623 0%, #1B1B1B 58%, #111111 100%)',
      }}
    >
      {/* Subtle dark showroom turntable ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[14%] bottom-[13%] h-10 rounded-[100%] border border-[#F5F2EB]/10 bg-[#000000]/30"
      />

      {/* Top Left Mode Badge */}
      <div className="pointer-events-none absolute left-3.5 top-3.5 sm:left-5 sm:top-5 z-20 flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F2EB]/14 bg-[#111111]/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F5F2EB] backdrop-blur-md">
          <Box className="h-3.5 w-3.5 text-[#C8F169]" strokeWidth={1.8} />
          <span>
            {showRealWebGL
              ? `3D · ${modelConfig.kind.toUpperCase()}`
              : modelStatus === 'checking'
              ? 'Loading 3D...'
              : 'Interactive Preview'}
          </span>
        </span>
      </div>

      {/* Real Editorial Reference Thumbnail Corner (shows exact WYBE artwork alongside 3D mesh!) */}
      {showRealWebGL && !compact && !isScrollMode && (
        <div className="hidden sm:flex absolute left-5 bottom-16 z-20 items-center gap-2.5 rounded-xl border border-[#F5F2EB]/12 bg-[#111111]/85 p-1.5 pr-3 backdrop-blur-md">
          <img
            src={product.image}
            alt={product.name}
            className="h-11 w-9 rounded-lg object-cover"
          />
          <div className="text-[10px] leading-tight">
            <p className="font-semibold uppercase tracking-[0.14em] text-[#C8F169]">Official Photo</p>
            <p className="text-[#A6A39B] mt-0.5">{activeColor?.name}</p>
          </div>
        </div>
      )}

      {/* Top Right Controls (Clean — no Play/Pause button; 3D runs naturally by default) */}
      {!compact && (
        <div className="absolute right-3.5 top-3.5 sm:right-5 sm:top-5 z-20 flex items-center gap-1.5">
          {!isScrollMode && (
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset 3D view"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F2EB]/14 bg-[#111111]/80 text-[#F5F2EB] backdrop-blur-md hover:border-[#C8F169] hover:text-[#C8F169] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Open fullscreen 3D viewer'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F2EB]/14 bg-[#111111]/80 text-[#F5F2EB] backdrop-blur-md hover:border-[#C8F169] hover:text-[#C8F169] transition-colors"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      )}

      {/* Stage */}
      {showRealWebGL && modelConfig ? (
        <div className="h-full w-full">
          <Suspense
            fallback={
              <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-8">
                <img
                  src={product.image}
                  alt={product.name}
                  className="max-h-[58%] rounded-2xl object-cover opacity-55"
                />
                <div className="inline-flex items-center gap-2 rounded-full border border-[#F5F2EB]/14 bg-[#111111]/90 px-4 py-2 text-[11.5px] uppercase tracking-[0.14em] text-[#D8D0C2]">
                  <span className="h-3 w-3 rounded-full border-2 border-[#C8F169] border-t-transparent animate-spin" />
                  <span>Loading 3D Garment...</span>
                </div>
              </div>
            }
          >
            <LazyProduct3DCanvas
              modelUrl={modelConfig.path}
              modelKind={modelConfig.kind}
              productSlug={product.slug}
              artworkSpec={artworkSpec}
              selectedColorHex={activeColor?.hex}
              artworkImage={modelConfig.artworkImage}
              scaleMultiplier={modelConfig.scale ?? 1}
              positionY={modelConfig.positionY ?? 0}
              rotationY={modelConfig.rotationY ?? 0}
              tintableMaterials={modelConfig.tintableMaterials}
              autoRotate={autoRotate}
              preset={preset}
              presetNonce={presetNonce}
              scrollProgress={scrollProgress}
              onUserInteract={() => {
                setAutoRotate(false);
                setHasInteracted(true);
              }}
              onWebGLError={() => setWebglFailed(true)}
            />
          </Suspense>
        </div>
      ) : (
        <div
          onPointerDown={onFallbackPointerDown}
          onPointerMove={onFallbackPointerMove}
          onPointerUp={endFallbackDrag}
          onPointerCancel={endFallbackDrag}
          onPointerLeave={endFallbackDrag}
          className={`flex h-full w-full items-center justify-center px-8 pt-14 pb-20 ${
            isScrollMode ? 'cursor-default' : draggingFallback ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ perspective: '1200px', touchAction: isScrollMode ? 'pan-y' : 'none' }}
        >
          <div
            className="flex h-full w-full items-center justify-center"
            style={{
              transform: `rotateX(${fallbackTilt.rx}deg) rotateY(${fallbackTilt.ry}deg) scale(${fallbackZoom})`,
              transition: draggingFallback
                ? 'transform 0.06s linear'
                : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <img
              src={product.image}
              alt={`${product.name} in ${activeColor?.name || product.primaryColor}`}
              draggable={false}
              className="max-h-[90%] max-w-[90%] rounded-2xl object-cover shadow-2xl border border-[#F5F2EB]/10"
            />
          </div>
        </div>
      )}

      {/* Subtle Instructional Label */}
      <AnimatePresence>
        {!hasInteracted && !isScrollMode && !compact && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="pointer-events-none absolute left-1/2 bottom-16 z-20 -translate-x-1/2 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#C8F169]/30 bg-[#111111]/88 px-4 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#C8F169] backdrop-blur-md"
          >
            <Move3D className="h-3.5 w-3.5" />
            <span>DRAG TO EXPLORE IN 3D</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Camera Controls */}
      {!compact && !isScrollMode && (
        <div className="absolute inset-x-4 bottom-3.5 z-20 flex items-center justify-center">
          {showRealWebGL ? (
            <div className="inline-flex items-center gap-1 rounded-full border border-[#F5F2EB]/14 bg-[#111111]/88 p-1 backdrop-blur-md">
              {VIEW_PRESETS.map((vp) => (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => handlePresetClick(vp.id)}
                  className={`rounded-full px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    preset === vp.id
                      ? 'bg-[#C8F169] text-[#111111]'
                      : 'text-[#A6A39B] hover:text-[#F5F2EB] hover:bg-[#242424]'
                  }`}
                >
                  {vp.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F2EB]/14 bg-[#111111]/88 px-3 py-1.5 backdrop-blur-md text-[#F5F2EB]">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setFallbackZoom((z) => Math.max(0.88, Number((z - 0.14).toFixed(2))))}
                className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#242424]"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[42px] text-center text-[11px] font-mono text-[#A6A39B]">
                {Math.round(fallbackZoom * 100)}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setFallbackZoom((z) => Math.min(1.6, Number((z + 0.14).toFixed(2))))}
                className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#242424]"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
