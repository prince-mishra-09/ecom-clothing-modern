import React from 'react';

interface HangerSvgProps {
  className?: string;
}

/**
 * Sleek dark architectural brushed-steel & matte-charcoal streetwear hanger
 * designed to hook cleanly onto the curved showroom wardrobe rail.
 */
export const HangerSvg: React.FC<HangerSvgProps> = ({ className = '' }) => {
  return (
    <svg
      viewBox="0 0 220 96"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wybeHookMetal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5F2EB" />
          <stop offset="45%" stopColor="#A6A39B" />
          <stop offset="100%" stopColor="#4A4A46" />
        </linearGradient>
        <linearGradient id="wybeBarDark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B3B37" />
          <stop offset="50%" stopColor="#20201E" />
          <stop offset="100%" stopColor="#0E0E0D" />
        </linearGradient>
      </defs>
      {/* Brushed steel hook wrapping cleanly over the curved wire */}
      <path
        d="M110 37 C110 26 110 23 114 20 C120 15 122 8 115 4 C109 1 102 5 103 11"
        stroke="url(#wybeHookMetal)"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <ellipse cx="110" cy="37" rx="4.4" ry="2.3" fill="url(#wybeHookMetal)" />
      {/* Sculpted matte-black architectural shoulders */}
      <path
        d="M106 37 C101 38 96 42 84 49 C62 61 36 72 20 79 C14 82 14 89 21 90 C28 91 38 87 58 76 C78 65 98 56 110 56 C122 56 142 65 162 76 C182 87 192 91 199 90 C206 89 206 82 200 79 C184 72 158 61 136 49 C124 42 119 38 114 37 Z"
        fill="url(#wybeBarDark)"
        stroke="rgba(216,208,194,0.22)"
        strokeWidth="1"
      />
      {/* Subtle metallic shoulder highlight */}
      <path
        d="M107 39 C98 43 72 56 26 78 C22 80 23 84 29 82 C65 64 95 49 110 49 C125 49 155 64 191 82 C197 84 198 80 194 78 C148 56 122 43 113 39 Z"
        fill="rgba(245,242,235,0.14)"
      />
    </svg>
  );
};
