import React, { useState } from 'react';
import { Box, Heart, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { Product } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { formatINR, getDiscountPercent } from '../../services/filterEngine';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0 }) => {
  const { navigateProduct, toggleWishlist, isWishlisted, addToCart } = useStore();
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || product.primaryColor);
  const saved = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.2) }}
      className="group flex flex-col"
    >
      {/* Image Stage */}
      <div className="relative overflow-hidden rounded-[20px] border border-[#F5F2EB]/8 bg-[#242424] aspect-[3/3.85] transition-all duration-300 group-hover:border-[#C8F169]/45">
        <button
          type="button"
          onClick={() => navigateProduct(product.slug)}
          className="block h-full w-full cursor-pointer focus:outline-none"
          aria-label={`Open ${product.name} in 3D`}
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111]/60 via-transparent to-transparent" />
        </button>

        {/* Top Left Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {discount && (
            <span className="w-fit rounded-full bg-[#C8F169] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.06em] text-[#111111]">
              -{discount}%
            </span>
          )}
          {product.isNew && (
            <span className="w-fit rounded-full border border-[#F5F2EB]/20 bg-[#111111]/85 px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#F5F2EB]">
              New
            </span>
          )}
          <span className="inline-flex w-fit items-center gap-1 rounded-full border border-[#F5F2EB]/18 bg-[#111111]/85 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#C8F169]">
            <Box className="h-2.5 w-2.5" />
            3D
          </span>
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name}`}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all cursor-pointer ${
            saved
              ? 'border-[#C8F169] bg-[#C8F169] text-[#111111]'
              : 'border-[#F5F2EB]/16 bg-[#111111]/75 text-[#F5F2EB] hover:border-[#C8F169] hover:text-[#C8F169]'
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Add Bar */}
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100">
          <button
            type="button"
            onClick={() =>
              addToCart(product.id, product.sizes[Math.min(1, product.sizes.length - 1)] || 'M', selectedColor, 1)
            }
            className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#C8F169] py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#D9FA82] transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Quick Add ({product.sizes[Math.min(1, product.sizes.length - 1)] || 'M'})
          </button>
        </div>
      </div>

      {/* Meta */}
      <div className="mt-3.5 flex flex-1 flex-col">
        <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#A6A39B]">
          <span>
            {product.category} · {product.fit}
          </span>
          {product.gsm && <span className="text-[#D8D0C2]">{product.gsm}</span>}
        </div>

        <button
          type="button"
          onClick={() => navigateProduct(product.slug)}
          className="mt-1.5 text-left font-display text-[16px] font-semibold uppercase leading-snug tracking-[0.02em] text-[#F5F2EB] hover:text-[#C8F169] transition-colors cursor-pointer"
        >
          {product.name}
        </button>

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-bold text-[#C8F169]">{formatINR(product.price)}</span>
            {product.originalPrice && (
              <span className="text-[12px] text-[#A6A39B] line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {product.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                title={c.name}
                onClick={() => setSelectedColor(c.name)}
                className={`h-3.5 w-3.5 rounded-full border transition-transform ${
                  selectedColor === c.name
                    ? 'scale-110 border-[#C8F169] ring-1 ring-[#C8F169]/40'
                    : 'border-[#F5F2EB]/30'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
};
