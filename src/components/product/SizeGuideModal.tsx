import React from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  category: string;
}

const SIZE_ROWS = [
  { size: 'XS', chest: '36–38', length: '25.5', shoulder: '18.5' },
  { size: 'S', chest: '38–40', length: '26.5', shoulder: '20.0' },
  { size: 'M', chest: '40–42', length: '27.5', shoulder: '21.0' },
  { size: 'L', chest: '42–44', length: '28.5', shoulder: '22.0' },
  { size: 'XL', chest: '44–46', length: '29.5', shoulder: '23.0' },
];

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ open, onClose, category }) => (
  <AnimatePresence>
    {open && (
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/70 backdrop-blur-xs"
        />
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="WYBE Size Guide"
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="relative z-10 w-full max-w-xl rounded-[24px] border border-[#F5F2EB]/14 bg-[#1B1B1B] p-6 sm:p-8 text-[#F5F2EB] shadow-2xl"
        >
          <div className="flex items-start justify-between border-b border-[#F5F2EB]/10 pb-4">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#C8F169]">
                WYBE Fit Reference
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold uppercase">
                {category} Size Guide
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close size guide"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#242424]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-4 text-[13px] text-[#A6A39B]">
            Measurements are general reference estimates in inches. Verify garment-specific specs on the official WYBE product listing before ordering — replacements apply only to size chart mismatches per official policy.
          </p>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-[#F5F2EB]/10 bg-[#111111]">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[#F5F2EB]/10 text-[10.5px] uppercase tracking-[0.16em] text-[#C8F169]">
                <tr>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Chest</th>
                  <th className="px-4 py-3">Length</th>
                  <th className="px-4 py-3">Shoulder</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F2EB]/8 text-[#D8D0C2]">
                {SIZE_ROWS.map((r) => (
                  <tr key={r.size}>
                    <td className="px-4 py-3 font-bold text-[#F5F2EB]">{r.size}</td>
                    <td className="px-4 py-3">{r.chest}&quot;</td>
                    <td className="px-4 py-3">{r.length}&quot;</td>
                    <td className="px-4 py-3">{r.shoulder}&quot;</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#C8F169] px-6 py-2.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#111111]"
            >
              Got It
            </button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);
