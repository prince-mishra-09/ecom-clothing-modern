import React, { useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';
import { WYBE_BRAND, WYBE_POLICIES } from '../../data/wybeData';

export const PolicyModal: React.FC = () => {
  const { policyModal, setPolicyModal } = useStore();
  const [orderId, setOrderId] = useState('');
  const [tracked, setTracked] = useState(false);

  const close = () => {
    setPolicyModal(null);
    setTracked(false);
  };

  return (
    <AnimatePresence>
      {policyModal && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="absolute inset-0 bg-black/75 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-xl max-h-[84vh] overflow-y-auto rounded-[24px] border border-[#F5F2EB]/14 bg-[#1B1B1B] p-6 sm:p-8 text-[#F5F2EB] shadow-2xl"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close modal"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#242424]"
            >
              <X className="h-5 w-5" />
            </button>

            {policyModal === 'shipping' && (
              <div className="space-y-4 text-[14px] text-[#D8D0C2]">
                <h2 className="font-display text-2xl font-bold uppercase text-[#F5F2EB]">
                  Shipping Policy
                </h2>
                <p><strong className="text-[#F5F2EB]">Processing:</strong> {WYBE_POLICIES.shipping.processing}</p>
                <p><strong className="text-[#C8F169]">Prepaid Orders:</strong> {WYBE_POLICIES.shipping.prepaidNote}</p>
                <p><strong className="text-[#F5F2EB]">COD Orders:</strong> {WYBE_POLICIES.shipping.codNote}</p>
                <div className="space-y-2 rounded-xl border border-[#F5F2EB]/10 bg-[#111111] p-4">
                  {WYBE_POLICIES.shipping.zones.map((z) => (
                    <div key={z.label} className="flex justify-between gap-4 text-[13px]">
                      <span className="text-[#A6A39B]">{z.label}</span>
                      <strong className="shrink-0 text-[#C8F169]">{z.eta}</strong>
                    </div>
                  ))}
                </div>
                <p className="text-[12.5px] text-[#A6A39B]">Courier partners: {WYBE_POLICIES.shipping.partners}. {WYBE_POLICIES.shipping.international}</p>
                <a
                  href={WYBE_POLICIES.shipping.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#C8F169] hover:underline"
                >
                  Read Official Policy <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}

            {policyModal === 'refund' && (
              <div className="space-y-4 text-[14px] text-[#D8D0C2]">
                <h2 className="font-display text-2xl font-bold uppercase text-[#F5F2EB]">
                  Return &amp; Refund Policy
                </h2>
                <p><strong className="text-[#C8F169]">Window:</strong> Return or replacement requests must be raised within {WYBE_POLICIES.refund.window}.</p>
                <p><strong className="text-[#F5F2EB]">Wrong / Damaged Items:</strong> Report within {WYBE_POLICIES.refund.damageWindow}.</p>
                <p>{WYBE_POLICIES.refund.summary}</p>
                <a
                  href={WYBE_POLICIES.refund.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#C8F169] hover:underline"
                >
                  Read Official Policy <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}

            {policyModal === 'contact' && (
              <div className="space-y-3 text-[14px] text-[#D8D0C2]">
                <h2 className="font-display text-2xl font-bold uppercase text-[#F5F2EB]">
                  Contact WYBE Clothing
                </h2>
                <p><strong className="text-[#F5F2EB]">Email:</strong> {WYBE_BRAND.email}</p>
                <p><strong className="text-[#F5F2EB]">WhatsApp / Phone:</strong> {WYBE_BRAND.phone}</p>
                <p><strong className="text-[#F5F2EB]">Support Hours:</strong> {WYBE_BRAND.supportHours}</p>
                <p><strong className="text-[#F5F2EB]">Instagram:</strong> {WYBE_BRAND.instagram}</p>
                <p><strong className="text-[#F5F2EB]">Response Time:</strong> {WYBE_BRAND.responseTime}</p>
                <p className="text-[#A6A39B]">Country: {WYBE_BRAND.country}</p>
                <a
                  href={WYBE_POLICIES.contact.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#C8F169] hover:underline pt-2"
                >
                  Official Contact Page <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}

            {policyModal === 'track' && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold uppercase text-[#F5F2EB]">
                  Track Your Order
                </h2>
                <p className="text-[13.5px] text-[#A6A39B]">
                  Enter your Order ID or visit the official WYBE Clothing tracking portal sent via SMS/Email/WhatsApp after dispatch.
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setTracked(true);
                  }}
                  className="flex gap-2"
                >
                  <input
                    required
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    placeholder="Order ID (e.g. #WYBE1024)"
                    className="flex-1 rounded-xl border border-[#F5F2EB]/14 bg-[#111111] px-4 py-3 text-[13.5px] text-[#F5F2EB] focus:border-[#C8F169] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#C8F169] px-5 py-3 text-[12px] font-bold uppercase tracking-[0.12em] text-[#111111]"
                  >
                    Track
                  </button>
                </form>
                {tracked && (
                  <div className="rounded-xl border border-[#C8F169]/35 bg-[#111111] p-4 text-[13px] text-[#D8D0C2]">
                    Live courier tracking links ({WYBE_POLICIES.shipping.partners}) are sent automatically via SMS, Email &amp; WhatsApp. For assistance on <strong className="text-[#C8F169]">{orderId}</strong>, contact {WYBE_BRAND.phone}.
                  </div>
                )}
              </div>
            )}

            {(policyModal === 'terms' || policyModal === 'privacy') && (
              <div className="space-y-4 text-[14px] text-[#D8D0C2]">
                <h2 className="font-display text-2xl font-bold uppercase text-[#F5F2EB]">
                  {policyModal === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'}
                </h2>
                <p>
                  {policyModal === 'terms'
                    ? 'All orders, pricing, active offers, and checkout terms are governed by WYBE Clothing’s official live storefront at wybeclothing.com.'
                    : 'This interactive storefront saves cart, wishlist, and recently viewed items locally in your browser. Payments and order fulfillment occur securely through WYBE’s official checkout.'}
                </p>
                <a
                  href={WYBE_BRAND.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#C8F169] hover:underline"
                >
                  Visit wybeclothing.com <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
