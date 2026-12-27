import React from 'react';
import { Instagram, Mail, Phone } from 'lucide-react';
import { MEN_COLLECTIONS, WOMEN_COLLECTIONS, WYBE_BRAND } from '../../data/wybeData';
import { useStore } from '../../context/StoreContext';

export const Footer: React.FC = () => {
  const { navigateHome, navigateShop, setPolicyModal } = useStore();

  return (
    <footer className="bg-[#0C0C0B] text-[#F5F2EB] border-t border-[#F5F2EB]/10">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <button type="button" onClick={navigateHome} className="cursor-pointer">
              <span className="font-display text-3xl font-bold uppercase tracking-[-0.04em] text-[#F5F2EB]">
                WYBE<span className="text-[#C8F169]">.</span>
              </span>
            </button>
            <p className="max-w-xs text-[13.5px] leading-relaxed text-[#A6A39B]">
              {WYBE_BRAND.tagline}
            </p>
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#C8F169]">
              {WYBE_BRAND.statement}
            </p>

            <div className="space-y-2 pt-2 text-[13px] text-[#D8D0C2]">
              <a
                href={`mailto:${WYBE_BRAND.email}`}
                className="flex items-center gap-2 hover:text-[#C8F169]"
              >
                <Mail className="h-4 w-4 text-[#C8F169]" />
                {WYBE_BRAND.email}
              </a>
              <a
                href={`tel:${WYBE_BRAND.phone.replace(/[^+\d]/g, '')}`}
                className="flex items-center gap-2 hover:text-[#C8F169]"
              >
                <Phone className="h-4 w-4 text-[#C8F169]" />
                {WYBE_BRAND.phone}
              </a>
              <a
                href={WYBE_BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-[#C8F169]"
              >
                <Instagram className="h-4 w-4 text-[#C8F169]" />
                {WYBE_BRAND.instagram}
              </a>
              <p className="text-[12px] text-[#A6A39B] pt-1">
                Support: {WYBE_BRAND.supportHours} · {WYBE_BRAND.country}
              </p>
            </div>
          </div>

          {/* Men Collections */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#C8F169] mb-4">
              Men
            </h3>
            <ul className="grid grid-cols-1 gap-2 text-[13px] text-[#A6A39B]">
              {MEN_COLLECTIONS.slice(0, 8).map((c) => (
                <li key={c.label}>
                  <button
                    type="button"
                    onClick={() =>
                      navigateShop({
                        heading: c.label.toUpperCase(),
                        collection: c.collection,
                        gender: 'Men',
                        reset: true,
                      })
                    }
                    className="hover:text-[#F5F2EB] transition-colors cursor-pointer"
                  >
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Women Collections */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#C8F169] mb-4">
              Women
            </h3>
            <ul className="space-y-2 text-[13px] text-[#A6A39B]">
              {WOMEN_COLLECTIONS.map((c) => (
                <li key={c.label}>
                  <button
                    type="button"
                    onClick={() =>
                      navigateShop({
                        heading: c.label.toUpperCase(),
                        collection: c.collection,
                        gender: 'Women',
                        reset: true,
                      })
                    }
                    className="hover:text-[#F5F2EB] transition-colors cursor-pointer"
                  >
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Policies */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#C8F169] mb-4">
              Customer Support &amp; Policies
            </h3>
            <ul className="space-y-2 text-[13px] text-[#A6A39B]">
              <li>
                <button type="button" onClick={() => setPolicyModal('track')} className="hover:text-[#F5F2EB] cursor-pointer">
                  Track Order
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setPolicyModal('contact')} className="hover:text-[#F5F2EB] cursor-pointer">
                  Contact Information
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setPolicyModal('shipping')} className="hover:text-[#F5F2EB] cursor-pointer">
                  Shipping Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setPolicyModal('refund')} className="hover:text-[#F5F2EB] cursor-pointer">
                  Refund &amp; Return Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setPolicyModal('terms')} className="hover:text-[#F5F2EB] cursor-pointer">
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setPolicyModal('privacy')} className="hover:text-[#F5F2EB] cursor-pointer">
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright + Exact Developer Credit */}
        <div className="mt-14 border-t border-[#F5F2EB]/10 pt-8 flex flex-col gap-3 items-center justify-between text-center sm:flex-row sm:text-left">
          <p className="text-[12px] text-[#A6A39B]">
            © {new Date().getFullYear()} {WYBE_BRAND.name}. India. All rights reserved.
          </p>
          <p className="text-[12.5px] font-medium text-[#D8D0C2] tracking-[0.02em]">
            Designed and Developed by Prince Mishra, XWake.com
          </p>
        </div>
      </div>
    </footer>
  );
};
