import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Lock,
  Play,
  RotateCcw,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SHOP_BY_CATEGORIES } from '../../data/products';
import { WYBE_BRAND, WYBE_POLICIES } from '../../data/wybeData';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../services/filterEngine';

export const ShopByCategorySection: React.FC = () => {
  const { navigateShop } = useStore();
  return (
    <section className="py-20 sm:py-24 bg-[#1B1B1B] border-b border-[#F5F2EB]/8">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8F169]">
              Section 03 · Browse By Silhouette
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.03em] text-[#F5F2EB]">
              Shop By Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigateShop({ heading: 'ALL CATEGORIES', reset: true })}
            className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.16em] text-[#D8D0C2] hover:text-[#C8F169]"
          >
            Full Catalog <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {SHOP_BY_CATEGORIES.map((cat, i) => (
            <motion.button
              key={cat.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.04 }}
              onClick={() =>
                navigateShop({
                  heading: cat.title.toUpperCase(),
                  subtitle: cat.eyebrow,
                  collection: cat.collection,
                  reset: true,
                })
              }
              className={`group relative overflow-hidden rounded-[22px] border border-[#F5F2EB]/10 bg-[#242424] text-left cursor-pointer ${
                i === 0 ? 'sm:col-span-2 aspect-[16/10] sm:aspect-auto' : 'aspect-[3/3.6]'
              }`}
            >
              <img
                src={cat.image}
                alt={cat.title}
                loading="lazy"
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/92 via-[#111111]/25 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8F169]">
                    {cat.eyebrow}
                  </p>
                  <h3 className="mt-0.5 font-display text-xl sm:text-2xl font-bold uppercase text-[#F5F2EB]">
                    {cat.title}
                  </h3>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F5F2EB]/20 bg-[#111111]/70 text-[#F5F2EB] group-hover:bg-[#C8F169] group-hover:text-[#111111] group-hover:border-[#C8F169] transition-colors">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};

export const SignatureDropSection: React.FC = () => {
  const { products, navigateProduct, navigateShop } = useStore();
  const hero = products.find((p) => p.slug === 'universe-dtg') || products[0];
  return (
    <section className="py-20 sm:py-24 bg-[#111111] border-b border-[#F5F2EB]/8">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid overflow-hidden rounded-[28px] border border-[#F5F2EB]/10 bg-[#1B1B1B] lg:grid-cols-12">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-between gap-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8F169]">
                Section 04 · The Signature Drop
              </p>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase leading-[0.96] tracking-[-0.03em] text-[#F5F2EB]">
                360 GSM.
                <br />
                Built To
                <br />
                <span className="text-[#C8F169]">Stand Out.</span>
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#A6A39B]">
                Structured heavyweight boxy hoodies engineered for effortless volume, clean seam drape, and bold graphic identity. Explore every drop in interactive 3D before you purchase.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigateProduct(hero.slug)}
                className="inline-flex items-center gap-2 rounded-full bg-[#C8F169] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#D9FA82] cursor-pointer"
              >
                Inspect in 3D · {formatINR(hero.price)}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  navigateShop({
                    heading: 'SIGNATURE COLLECTION',
                    collection: 'Signature Collection',
                    reset: true,
                  })
                }
                className="rounded-full border border-[#F5F2EB]/20 px-6 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169] cursor-pointer"
              >
                View Signature Edit
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[380px] lg:min-h-[540px] bg-[#242424]">
            <img
              src={hero.image}
              alt={hero.name}
              loading="lazy"
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute bottom-5 left-5 right-5 sm:right-auto rounded-2xl border border-[#F5F2EB]/14 bg-[#111111]/88 px-5 py-3.5 backdrop-blur-md">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8F169]">
                Featured Drop
              </p>
              <p className="mt-0.5 font-display text-lg font-bold uppercase text-[#F5F2EB]">
                {hero.name}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const ShopByVideoSection: React.FC = () => {
  const { products, navigateProduct } = useStore();
  const reels = ['royal-blue-boxy-hoodie', 'timeless', 'withlove', 'wybe-banger']
    .map((s) => products.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <section className="py-20 sm:py-24 bg-[#1B1B1B] border-b border-[#F5F2EB]/8">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8F169]">
              Section 05 · Motion Lookbook
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.03em] text-[#F5F2EB]">
              Shop The Look
            </h2>
          </div>
          <p className="text-[13px] text-[#A6A39B]">Official WYBE editorial lookbook reels</p>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {reels.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => navigateProduct(p.slug)}
              className="group relative overflow-hidden rounded-[22px] border border-[#F5F2EB]/10 bg-[#242424] aspect-[9/14] text-left cursor-pointer"
            >
              <img
                src={p.image}
                alt={p.name}
                loading="lazy"
                className="ken-burns h-full w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/92 via-transparent to-[#111111]/25" />
              <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F2EB]/25 bg-[#111111]/65 text-[#C8F169] backdrop-blur-sm">
                <Play className="h-3.5 w-3.5 fill-current" />
              </span>
              <div className="absolute inset-x-3.5 bottom-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C8F169]">
                  {p.category}
                </p>
                <p className="mt-0.5 truncate font-display text-[14px] font-bold uppercase text-[#F5F2EB]">
                  {p.name}
                </p>
                <p className="text-[12.5px] font-semibold text-[#D8D0C2]">{formatINR(p.price)}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export const CompleteTheLookSection: React.FC = () => {
  const { products, addToCart, navigateProduct } = useStore();
  const combos = [
    {
      title: 'Hoodie + Sweatpant Duo',
      subtitle: 'Royal Blue Boxy Hoodie paired with Solid Black Baggy Sweatpant',
      slug: 'blue-wybe-plain-black-joggers-combo-pack-1',
    },
    {
      title: 'WYBE Heavyweight Cord Set',
      subtitle: 'Ombre Pink Waffle paired with Solid Black Baggy Sweatpant',
      slug: 'wybe-plain-black-joggers-nirvana-combo-pack',
    },
    {
      title: 'Boxy Zip + Baggy Bottom',
      subtitle: 'Black Zipper Boxy Hoodie styled with Heather Grey Sweatpant',
      slug: 'black-zipper-boxy-hoodie',
      secondarySlug: 'wybe-grey-joggers',
    },
  ];

  return (
    <section className="py-20 sm:py-24 bg-[#111111] border-b border-[#F5F2EB]/8">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8F169]">
            Section 06 · Styled Combinations
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.03em] text-[#F5F2EB]">
            Complete The Look
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {combos.map((combo) => {
            const p = products.find((x) => x.slug === combo.slug) || products[0];
            const sec = combo.secondarySlug ? products.find((x) => x.slug === combo.secondarySlug) : null;
            const total = sec ? p.price + sec.price : p.price;
            return (
              <div
                key={combo.title}
                className="flex flex-col overflow-hidden rounded-[24px] border border-[#F5F2EB]/10 bg-[#1B1B1B]"
              >
                <div className="relative aspect-[4/4.2] bg-[#242424] overflow-hidden">
                  <img
                    src={p.image}
                    alt={combo.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                  {sec && (
                    <img
                      src={sec.image}
                      alt={sec.name}
                      className="absolute bottom-3 right-3 h-24 w-20 rounded-xl object-cover border-2 border-[#C8F169]/60 shadow-2xl"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-display text-xl font-bold uppercase text-[#F5F2EB]">
                      {combo.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] text-[#A6A39B]">{combo.subtitle}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <span className="font-display text-xl font-bold text-[#C8F169]">
                      {formatINR(total)}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => navigateProduct(p.slug)}
                        className="rounded-full border border-[#F5F2EB]/18 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5F2EB] hover:border-[#C8F169]"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(p.id, 'M', p.primaryColor, 1);
                          if (sec) addToCart(sec.id, 'M', sec.primaryColor, 1);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#C8F169] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#111111] cursor-pointer"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Shop Look
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const WybeExperienceSection: React.FC = () => (
  <section id="about-wybe" className="py-24 sm:py-28 bg-[#1B1B1B] border-b border-[#F5F2EB]/8">
    <div className="mx-auto max-w-[1180px] px-5 sm:px-8 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#C8F169]">
        Section 07 · The WYBE Experience
      </p>
      <h2 className="mt-5 font-display text-4xl sm:text-6xl lg:text-7xl font-bold uppercase leading-[0.98] tracking-[-0.03em] text-[#F5F2EB]">
        Not Just What You Wear.
        <br />
        <span className="text-[#C8F169]">It&apos;s How You Show Up.</span>
      </h2>
      <p className="mx-auto mt-6 max-w-2xl text-[16px] leading-relaxed text-[#A6A39B]">
        {WYBE_BRAND.tagline} Built around individuality, bold proportions, textured knits, and self-expression — experienced in interactive 3D before it reaches your doorstep.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4 text-[12px] font-bold uppercase tracking-[0.18em] text-[#D8D0C2]">
        <span className="rounded-full border border-[#F5F2EB]/14 bg-[#111111] px-5 py-2.5">Individuality</span>
        <span className="rounded-full border border-[#F5F2EB]/14 bg-[#111111] px-5 py-2.5">Modern Streetwear</span>
        <span className="rounded-full border border-[#F5F2EB]/14 bg-[#111111] px-5 py-2.5">Heavyweight Structure</span>
        <span className="rounded-full border border-[#F5F2EB]/14 bg-[#111111] px-5 py-2.5">Wear Your Vibe</span>
      </div>
    </div>
  </section>
);

export const StyledByYouSection: React.FC = () => {
  const { products, navigateProduct } = useStore();
  const gallery = ['butterfly', 'porsche-boxy-fit-tee', 'grey-dual-zipper-boxy-hoodie', 'legacy-raglan', 'getout-here', 'wybe-plain-black-joggers']
    .map((s) => products.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <section className="py-20 sm:py-24 bg-[#111111] border-b border-[#F5F2EB]/8">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8F169]">
              Section 08 · Community Tag {WYBE_BRAND.instagram}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.03em] text-[#F5F2EB]">
              Styled By You
            </h2>
          </div>
          <a
            href={WYBE_BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.16em] text-[#C8F169] hover:text-[#F5F2EB]"
          >
            Follow {WYBE_BRAND.instagram} <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {gallery.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => navigateProduct(p.slug)}
              className="group relative overflow-hidden rounded-2xl border border-[#F5F2EB]/10 bg-[#242424] aspect-[3/4] cursor-pointer"
            >
              <img
                src={p.image}
                alt={p.name}
                loading="lazy"
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-[#111111]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3 text-center">
                <span className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#C8F169]">
                  Shop Look →
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export const TrustSection: React.FC = () => {
  const { setPolicyModal } = useStore();
  const pillars = [
    {
      icon: Truck,
      title: 'Free Prepaid Shipping',
      desc: 'Free delivery across India on UPI, Card, NetBanking & Wallet orders. ₹100 flat COD fee.',
      action: () => setPolicyModal('shipping'),
    },
    {
      icon: Clock,
      title: '24–48 Hr Dispatch',
      desc: `Verified & dispatched in ${WYBE_POLICIES.shipping.processing}.`,
      action: () => setPolicyModal('shipping'),
    },
    {
      icon: RotateCcw,
      title: '3-Day Returns Window',
      desc: 'Unworn with original tags. 48-hr reporting for wrong/damaged items.',
      action: () => setPolicyModal('refund'),
    },
    {
      icon: Lock,
      title: 'Dedicated IST Support',
      desc: `${WYBE_BRAND.supportHours} · ${WYBE_BRAND.phone}`,
      action: () => setPolicyModal('contact'),
    },
  ];
  return (
    <section className="py-16 bg-[#1B1B1B] border-b border-[#F5F2EB]/8">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              onClick={item.action}
              className="flex flex-col items-start rounded-2xl border border-[#F5F2EB]/10 bg-[#111111] p-5 text-left hover:border-[#C8F169]/45 transition-colors cursor-pointer"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C8F169]/12 text-[#C8F169]">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-[16px] font-bold uppercase text-[#F5F2EB]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#A6A39B]">{item.desc}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export const NewsletterSection: React.FC = () => {
  const { showToast } = useStore();
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      showToast('Enter a valid email address');
      return;
    }
    setDone(true);
    setEmail('');
    showToast("You're in the WYBE loop");
  };

  return (
    <section className="py-20 bg-[#111111] border-b border-[#F5F2EB]/8">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8F169]">
            Section 10 · Early Access
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.03em] text-[#F5F2EB]">
            Stay In The <span className="text-[#C8F169]">WYBE Loop.</span>
          </h2>
          <p className="mt-3 max-w-md text-[15px] text-[#A6A39B]">
            Get first access to new drops, exclusive releases, and special offers.
          </p>
        </div>

        <div className="lg:col-span-6">
          {done ? (
            <div className="inline-flex items-center gap-3 rounded-full border border-[#C8F169]/40 bg-[#1B1B1B] px-6 py-4 text-[14px] text-[#F5F2EB]">
              <Check className="h-4 w-4 text-[#C8F169]" />
              <span>Subscribed — watch your inbox for the next drop.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Newsletter email"
                className="flex-1 rounded-full border border-[#F5F2EB]/18 bg-[#1B1B1B] px-6 py-4 text-[14px] text-[#F5F2EB] placeholder:text-[#A6A39B]/60 focus:border-[#C8F169] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C8F169] px-8 py-4 text-[12.5px] font-bold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#D9FA82] cursor-pointer"
              >
                Join Drop List
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
