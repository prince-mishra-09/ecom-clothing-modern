import React from 'react';
import { ExternalLink, User, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';
import { WYBE_BRAND } from '../../data/wybeData';

export const AccountModal: React.FC = () => {
  const { accountOpen, setAccountOpen, wishlist, cartCount, setPolicyModal } = useStore();

  return (
    <AnimatePresence>
      {accountOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAccountOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="WYBE Account"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-md rounded-[24px] border border-[#F5F2EB]/14 bg-[#1B1B1B] p-6 sm:p-8 text-[#F5F2EB] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F5F2EB]/10 pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C8F169]/15 text-[#C8F169]">
                  <User className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold uppercase">WYBE Crew</h2>
                  <p className="text-[11.5px] text-[#A6A39B]">Orders &amp; Saved Drops</p>
                </div>
              </div>
              <button type="button" onClick={() => setAccountOpen(false)} aria-label="Close">
                <X className="h-5 w-5 text-[#A6A39B]" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl border border-[#F5F2EB]/10 bg-[#111111] p-4">
                <p className="font-display text-2xl font-bold text-[#C8F169]">{wishlist.length}</p>
                <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#A6A39B] mt-1">Wishlist</p>
              </div>
              <div className="rounded-xl border border-[#F5F2EB]/10 bg-[#111111] p-4">
                <p className="font-display text-2xl font-bold text-[#C8F169]">{cartCount}</p>
                <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#A6A39B] mt-1">In Bag</p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <a
                href={WYBE_BRAND.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C8F169] py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#111111]"
              >
                Sign In on wybeclothing.com
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setAccountOpen(false);
                  setPolicyModal('track');
                }}
                className="w-full rounded-full border border-[#F5F2EB]/18 py-3 text-[12px] font-bold uppercase tracking-[0.14em] text-[#F5F2EB] hover:border-[#C8F169]"
              >
                Track Existing Order
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
