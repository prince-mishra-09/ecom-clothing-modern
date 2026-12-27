import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Heart,
  MapPin,
  Minus,
  Plus,
  Rotate3D,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';
import { formatINR, getDiscountPercent } from '../../services/filterEngine';
import { estimateDeliveryByPincode, WYBE_POLICIES } from '../../data/wybeData';
import { ProductCard } from '../shop/ProductCard';
import { SizeGuideModal } from './SizeGuideModal';
import { Product3DViewer } from './Product3DViewer';

interface ProductDetailViewProps {
  slug: string;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({ slug }) => {
  const {
    products,
    recentlyViewed,
    navigateHome,
    navigateShop,
    addToCart,
    setCartOpen,
    toggleWishlist,
    isWishlisted,
    addReview,
    setPolicyModal,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug) || products[0],
    [products, slug]
  );

  // EVERY product page OPENS IN 3D BY DEFAULT (mandatory requirement!)
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || product.primaryColor);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes[Math.min(1, product.sizes.length - 1)] || 'M'
  );
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'care' | 'shipping' | 'reviews'>('details');

  // Delivery Pincode checker (uses real official WYBE shipping policy transit estimates)
  const [pincode, setPincode] = useState('');
  const [pinResult, setPinResult] = useState<ReturnType<typeof estimateDeliveryByPincode> | null>(null);

  // Authentic buyer review submission form
  const [revName, setRevName] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [showRevForm, setShowRevForm] = useState(false);

  useEffect(() => {
    setViewMode('3d'); // Always reset to 3D when switching products
    setSelectedPhotoIdx(0);
    setSelectedColor(product.colors[0]?.name || product.primaryColor);
    setSelectedSize(product.sizes[Math.min(1, product.sizes.length - 1)] || 'M');
    setQuantity(1);
    setPinResult(null);
  }, [product.id, product.colors, product.primaryColor, product.sizes]);

  const activeColor = product.colors.find((c) => c.name === selectedColor) || product.colors[0];
  const saved = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);

  const related = useMemo(
    () =>
      products
        .filter((p) => p.id !== product.id)
        .sort((a, b) => {
          const sa = (a.category === product.category ? 3 : 0) + (a.gender === product.gender ? 1 : 0);
          const sb = (b.category === product.category ? 3 : 0) + (b.gender === product.gender ? 1 : 0);
          return sb - sa;
        })
        .slice(0, 4),
    [products, product]
  );

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .filter((id) => id !== product.id)
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, products, product.id]
  );

  const handleCheckPin = (e: React.FormEvent) => {
    e.preventDefault();
    setPinResult(estimateDeliveryByPincode(pincode));
  };

  const handleBuyNow = () => {
    addToCart(product.id, selectedSize, selectedColor, quantity);
    setCartOpen(true);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    addReview(product.id, {
      author: revName.trim(),
      title: 'Verified Feedback Submission',
      comment: revComment.trim(),
      rating: revRating,
      fitNote: `${product.fit} fit`,
    });
    setRevName('');
    setRevComment('');
    setRevRating(5);
    setShowRevForm(false);
  };

  return (
    <motion.section
      key={product.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen bg-[#111111] pt-24 pb-28 sm:pt-28 text-[#F5F2EB]"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Breadcrumb */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#A6A39B]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={navigateHome}
              className="inline-flex items-center gap-1.5 uppercase tracking-[0.14em] hover:text-[#C8F169] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() =>
                navigateShop({
                  heading: product.category.toUpperCase(),
                  reset: true,
                })
              }
              className="hover:text-[#C8F169] transition-colors"
            >
              {product.category}
            </button>
            <span>/</span>
            <span className="text-[#F5F2EB] font-medium truncate max-w-[260px]">{product.name}</span>
          </div>

          <a
            href={product.shopifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#D8D0C2] hover:text-[#C8F169] transition-colors"
          >
            View on wybeclothing.com
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        {/* Main 2-Column 3D-First Layout */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT: Default Active 3D Viewer + Secondary Photo Toggle */}
          <div className="lg:col-span-7 space-y-4">
            {viewMode === '3d' ? (
              <Product3DViewer
                product={product}
                selectedColor={activeColor}
                className="aspect-[4/4.3] sm:aspect-[4/3.9] w-full shadow-2xl"
              />
            ) : (
              <div className="relative overflow-hidden rounded-[26px] border border-[#F5F2EB]/10 bg-[#1B1B1B] aspect-[4/4.3] sm:aspect-[4/3.9] flex items-center justify-center">
                <img
                  src={product.images[selectedPhotoIdx] || product.image}
                  alt={`${product.name} photo ${selectedPhotoIdx + 1}`}
                  className="h-full w-full object-cover object-top"
                />
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#C8F169] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#111111] shadow-lg cursor-pointer"
                >
                  <Rotate3D className="h-3.5 w-3.5" />
                  Back to 3D
                </button>
              </div>
            )}

            {/* Official Product Photos Strip BELOW 3D Viewer */}
            <div className="rounded-2xl border border-[#F5F2EB]/10 bg-[#1B1B1B] p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#A6A39B]">
                  Product Photos — <span className="text-[#F5F2EB]">Click to view</span>
                </p>
                {viewMode === 'photo' && (
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#C8F169] hover:underline cursor-pointer"
                  >
                    <Rotate3D className="h-3 w-3" />
                    Back to 3D
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`flex h-20 w-24 shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border transition-all cursor-pointer ${
                    viewMode === '3d'
                      ? 'border-[#C8F169] bg-[#C8F169]/12 text-[#C8F169]'
                      : 'border-[#F5F2EB]/12 bg-[#111111] text-[#A6A39B] hover:border-[#F5F2EB]/35'
                  }`}
                >
                  <Rotate3D className="h-5 w-5" />
                  <span className="text-[9.5px] font-bold uppercase tracking-[0.14em]">3D Default</span>
                </button>

                {product.images.map((imgUrl, i) => (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => {
                      setSelectedPhotoIdx(i);
                      setViewMode('photo');
                    }}
                    className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border transition-all cursor-pointer ${
                      viewMode === 'photo' && selectedPhotoIdx === i
                        ? 'border-[#C8F169] ring-2 ring-[#C8F169]/25'
                        : 'border-[#F5F2EB]/12 bg-[#242424] hover:border-[#C8F169]/60'
                    }`}
                  >
                    <img src={imgUrl} alt={`${product.name} photo ${i + 1}`} className="h-full w-full object-cover object-top" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Purchase Options & Store Info */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em]">
                  <span className="text-[#C8F169]">{product.category}</span>
                  <span className="text-[#A6A39B]">· {product.fit} Fit</span>
                  {product.gsm && <span className="rounded bg-[#242424] px-2 py-0.5 text-[#D8D0C2]">{product.gsm}</span>}
                </div>

                <h1 className="mt-2.5 font-display text-3xl sm:text-4xl font-bold uppercase leading-[1.06] tracking-[-0.02em] text-[#F5F2EB]">
                  {product.name}
                </h1>
                <p className="mt-2 text-[14.5px] text-[#A6A39B]">{product.subtitle}</p>

                <div className="mt-5 flex items-baseline gap-3">
                  <span className="font-display text-3xl font-bold text-[#C8F169]">
                    {formatINR(product.price)}
                  </span>
                  {product.originalPrice && (
                    <>
                      <span className="text-[17px] text-[#A6A39B] line-through">
                        {formatINR(product.originalPrice)}
                      </span>
                      {discount && (
                        <span className="rounded-full bg-[#C8F169]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#C8F169]">
                          {discount}% OFF
                        </span>
                      )}
                    </>
                  )}
                </div>
                <p className="mt-1 text-[11.5px] text-[#A6A39B]">
                  Inclusive of GST · Free shipping on prepaid orders · ₹100 COD fee
                </p>
              </div>

              <p className="border-t border-[#F5F2EB]/10 pt-5 text-[14.5px] leading-relaxed text-[#D8D0C2]/90">
                {product.description}
              </p>

              {/* Color Swatches */}
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A6A39B]">
                  Colour: <strong className="text-[#F5F2EB]">{selectedColor}</strong>
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {product.colors.map((c) => {
                    const active = c.name === selectedColor;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[12px] font-medium transition-all cursor-pointer ${
                          active
                            ? 'border-[#C8F169] bg-[#C8F169]/12 text-[#F5F2EB]'
                            : 'border-[#F5F2EB]/14 bg-[#1B1B1B] text-[#A6A39B] hover:border-[#F5F2EB]/40'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-[#F5F2EB]/25"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sizes */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A6A39B]">
                    Size: <strong className="text-[#F5F2EB]">{selectedSize}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#C8F169] hover:underline underline-offset-4 cursor-pointer"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    Size Guide
                  </button>
                </div>
                <div className="mt-2.5 grid grid-cols-5 gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`h-11 rounded-xl border text-[13px] font-bold transition-all cursor-pointer ${
                        selectedSize === sz
                          ? 'border-[#C8F169] bg-[#C8F169] text-[#111111]'
                          : 'border-[#F5F2EB]/15 bg-[#1B1B1B] text-[#F5F2EB] hover:border-[#C8F169]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity & Real Stock Status */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex items-center rounded-full border border-[#F5F2EB]/16 bg-[#1B1B1B]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#242424]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-[13.5px] font-semibold">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#242424]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="inline-flex items-center gap-2 text-[12.5px] text-[#D8D0C2]">
                  <span className="h-2 w-2 rounded-full bg-[#C8F169]" />
                  <span>{product.stockStatus === 'in_stock' ? 'In Stock · Dispatches in 24–48 hrs' : 'Check Live Stock'}</span>
                </div>
              </div>

              {/* Purchase Buttons */}
              <div className="flex flex-col gap-3">
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => addToCart(product.id, selectedSize, selectedColor, quantity)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#C8F169] px-6 py-4 text-[12.5px] font-bold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#D9FA82] transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                    className={`flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border transition-all cursor-pointer ${
                      saved
                        ? 'border-[#C8F169] bg-[#C8F169] text-[#111111]'
                        : 'border-[#F5F2EB]/20 bg-[#1B1B1B] text-[#F5F2EB] hover:border-[#C8F169]'
                    }`}
                  >
                    <Heart className={`h-5 w-5 ${saved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full rounded-full border border-[#F5F2EB]/24 bg-[#242424] py-3.5 text-[12.5px] font-bold uppercase tracking-[0.14em] text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169] transition-colors cursor-pointer"
                >
                  Buy Now · {formatINR(product.price * quantity)}
                </button>
              </div>

              {/* Delivery Pincode Checker */}
              <div className="rounded-2xl border border-[#F5F2EB]/10 bg-[#1B1B1B] p-4 space-y-3">
                <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#D8D0C2]">
                  <MapPin className="h-3.5 w-3.5 text-[#C8F169]" />
                  <span>Check Delivery Timeline (India)</span>
                </div>
                <form onSubmit={handleCheckPin} className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit pincode"
                    className="flex-1 rounded-xl border border-[#F5F2EB]/14 bg-[#111111] px-3.5 py-2 text-[13px] text-[#F5F2EB] placeholder:text-[#A6A39B]/60 focus:border-[#C8F169] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#242424] border border-[#F5F2EB]/16 px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169] cursor-pointer"
                  >
                    Check
                  </button>
                </form>
                {pinResult && (
                  <p className={`text-[12px] ${pinResult.valid ? 'text-[#C8F169]' : 'text-[#D8D0C2]'}`}>
                    {pinResult.valid ? `${pinResult.zone}: Est. ${pinResult.eta} — ${pinResult.note}` : pinResult.note}
                  </p>
                )}
              </div>

              {/* Trust Strip */}
              <div className="grid grid-cols-2 gap-3 text-[12px] text-[#A6A39B]">
                <button
                  type="button"
                  onClick={() => setPolicyModal('shipping')}
                  className="flex items-start gap-2 rounded-xl border border-[#F5F2EB]/8 bg-[#1B1B1B]/60 p-3 text-left hover:border-[#C8F169]/40 transition-colors"
                >
                  <Truck className="h-4 w-4 shrink-0 text-[#C8F169] mt-0.5" />
                  <span>Free prepaid shipping across India</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPolicyModal('refund')}
                  className="flex items-start gap-2 rounded-xl border border-[#F5F2EB]/8 bg-[#1B1B1B]/60 p-3 text-left hover:border-[#C8F169]/40 transition-colors"
                >
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#C8F169] mt-0.5" />
                  <span>3-day return &amp; replacement window</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabbed Specs, Care, Shipping & Authentic Reviews */}
        <div className="mt-16 border-t border-[#F5F2EB]/10 pt-10">
          <div className="flex gap-2 overflow-x-auto no-scrollbar border-b border-[#F5F2EB]/10 pb-3">
            {[
              { id: 'details' as const, label: 'Product Details' },
              { id: 'care' as const, label: 'Fabric & Care' },
              { id: 'shipping' as const, label: 'Shipping & Returns' },
              { id: 'reviews' as const, label: `Reviews (${product.reviews.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-full px-5 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#C8F169] text-[#111111]'
                    : 'text-[#A6A39B] hover:bg-[#1B1B1B] hover:text-[#F5F2EB]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-7 max-w-4xl">
            {activeTab === 'details' && (
              <ul className="grid gap-3.5 sm:grid-cols-2 text-[14px] text-[#D8D0C2]">
                {product.details.map((d) => (
                  <li key={d} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#C8F169] mt-0.5" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            )}

            {activeTab === 'care' && (
              <div className="grid gap-8 sm:grid-cols-2 text-[14px] text-[#D8D0C2]">
                <div>
                  <h3 className="font-display text-lg font-bold uppercase text-[#F5F2EB]">Fabric</h3>
                  <p className="mt-2">{product.fabric}</p>
                  {product.gsm && <p className="mt-1 text-[#C8F169] font-semibold">{product.gsm}</p>}
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold uppercase text-[#F5F2EB]">Wash Care</h3>
                  <ul className="mt-2 space-y-2">
                    {product.care.map((c) => (
                      <li key={c} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#C8F169]" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="space-y-3 text-[14px] leading-relaxed text-[#D8D0C2]">
                <p><strong className="text-[#F5F2EB]">Dispatch:</strong> {WYBE_POLICIES.shipping.processing}</p>
                <p><strong className="text-[#F5F2EB]">Prepaid:</strong> {WYBE_POLICIES.shipping.prepaidNote}</p>
                <p><strong className="text-[#F5F2EB]">COD:</strong> {WYBE_POLICIES.shipping.codNote}</p>
                <p><strong className="text-[#F5F2EB]">Returns:</strong> Requests within {WYBE_POLICIES.refund.window}. {WYBE_POLICIES.refund.summary}</p>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="text-[14px] text-[#A6A39B]">
                    {product.reviews.length === 0
                      ? 'No verified customer reviews loaded for this drop yet. Authentic buyer reviews sync directly from the live store.'
                      : `${product.reviews.length} submitted review(s).`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowRevForm((v) => !v)}
                    className="rounded-full border border-[#F5F2EB]/22 px-5 py-2 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169]"
                  >
                    {showRevForm ? 'Cancel' : 'Leave Feedback'}
                  </button>
                </div>

                {showRevForm && (
                  <form
                    onSubmit={handleReviewSubmit}
                    className="space-y-4 rounded-2xl border border-[#F5F2EB]/12 bg-[#1B1B1B] p-5"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      className="w-full rounded-xl border border-[#F5F2EB]/14 bg-[#111111] px-4 py-2.5 text-[13.5px] text-[#F5F2EB] focus:border-[#C8F169] focus:outline-none"
                    />
                    <textarea
                      required
                      rows={3}
                      placeholder="Share how the fabric, fit, and sizing felt..."
                      value={revComment}
                      onChange={(e) => setRevComment(e.target.value)}
                      className="w-full rounded-xl border border-[#F5F2EB]/14 bg-[#111111] px-4 py-2.5 text-[13.5px] text-[#F5F2EB] focus:border-[#C8F169] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-[#C8F169] px-6 py-2.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#111111]"
                    >
                      Submit Feedback
                    </button>
                  </form>
                )}

                {product.reviews.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-[#F5F2EB]/10 bg-[#1B1B1B] p-5">
                    <div className="flex justify-between text-[13px]">
                      <strong className="text-[#F5F2EB]">{r.author}</strong>
                      <span className="text-[#A6A39B]">{r.date}</span>
                    </div>
                    <p className="mt-2 text-[14px] text-[#D8D0C2]">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        <div className="mt-20 border-t border-[#F5F2EB]/10 pt-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8F169]">
            Pair It With
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase text-[#F5F2EB] mb-8">
            Related Pieces
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item, idx) => (
              <ProductCard key={item.id} product={item} index={idx} />
            ))}
          </div>
        </div>

        {/* Recently Viewed */}
        {recentProducts.length > 0 && (
          <div className="mt-16 border-t border-[#F5F2EB]/10 pt-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A6A39B]">
              History
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold uppercase text-[#F5F2EB] mb-8">
              Recently Viewed
            </h2>
            <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
              {recentProducts.map((item, idx) => (
                <ProductCard key={item.id} product={item} index={idx} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Purchase Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-[#F5F2EB]/12 bg-[#111111]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="min-w-0">
          <p className="truncate font-display text-[13px] font-bold uppercase text-[#F5F2EB]">
            {product.name}
          </p>
          <p className="text-[13px] font-bold text-[#C8F169]">
            {formatINR(product.price)} · Size {selectedSize}
          </p>
        </div>
        <button
          type="button"
          onClick={() => addToCart(product.id, selectedSize, selectedColor, quantity)}
          className="shrink-0 rounded-full bg-[#C8F169] px-5 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#111111]"
        >
          Add to Cart
        </button>
      </div>

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        category={product.category}
      />
    </motion.section>
  );
};
