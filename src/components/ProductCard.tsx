import React from 'react';
import { Star, ShoppingCart, Sparkles, Heart } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onViewDetails,
  onQuickAdd,
  isFavorite = false,
  onToggleFavorite
}) => {
  // Calculate discount percentage
  const discountPercent = Math.round(((product.price - product.salePrice) / product.price) * 100);
  const isOutOfStock = product.stock <= 0;

  return (
    <div 
      className="group relative flex flex-col overflow-hidden bg-white rounded-2xl border border-stone-100 shadow-sm transition-all duration-300 hover:shadow-md hover:border-rose-100/50"
    >
      {/* Percentage Off Tag */}
      {discountPercent > 0 && (
        <span className="absolute top-3 left-3 z-20 inline-flex items-center gap-1 bg-rose-600 px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-sm">
          <Sparkles className="w-2.5 h-2.5 animate-pulse" />
          <span>{discountPercent}% OFF</span>
        </span>
      )}

      {/* Favorite Button Overlay (Top Right) */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite?.(product);
        }}
        className={`absolute top-3 right-3 z-20 flex items-center justify-center w-8 h-8 rounded-full shadow-sm hover:scale-110 active:scale-95 transition-all duration-300 ${
          isFavorite 
            ? 'bg-rose-50 border border-rose-100 text-rose-600' 
            : 'bg-white/80 hover:bg-white text-stone-400 hover:text-rose-600 border border-stone-100 backdrop-blur-xs'
        }`}
        title={isFavorite ? 'Remove from Wishlist' : 'Add to Wishlist'}
      >
        <Heart className={`w-4   h-4 ${isFavorite ? 'fill-rose-600 stroke-rose-600 stroke-[2.2px]' : 'stroke-[1.8px]'}`} />
      </button>

      {/* Product Image Wrapper */}
      <div 
        onClick={() => onViewDetails(product)}
        className="relative overflow-hidden aspect-square w-full bg-stone-50 cursor-pointer"
      >
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
          onError={(e) => {
            // Safe fallback image if the internet block is encountered
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1598560917505-59a3ad559071?w=800';
          }}
        />

        {/* Stock warning status - beautifully overlayed inside image footer */}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute bottom-3 left-3 z-10 bg-amber-500/90 backdrop-blur-xs text-white px-2 py-0.5 rounded-md text-[9px] font-bold shadow-sm font-mono tracking-wide">
            ⚠️ ONLY {product.stock} LEFT IN STOCK
          </span>
        )}

        {/* Out of Stock tag - beautifully overlayed inside image footer */}
        {isOutOfStock && (
          <span className="absolute bottom-3 left-3 z-10 bg-stone-850/95 backdrop-blur-xs text-white px-2 py-0.5 rounded-md text-[9px] font-bold shadow-sm font-mono tracking-widest">
            🥀 SOLD OUT ARCHIVE
          </span>
        )}

        {/* Subtle hover veneer layer */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>

      {/* Product Information Details */}
      <div className="flex-1 flex flex-col p-4 bg-white">
        <div className="flex items-center gap-1.5 mb-1.5">
          <span className="text-[10px] font-mono font-bold tracking-widest text-emerald-800 uppercase">
            {product.category}
          </span>
          <span className="w-1 h-1 bg-stone-300 rounded-full"></span>
          {/* Reviews Star count */}
          <div className="flex items-center text-amber-400">
            <Star className="w-3 h-3 fill-amber-400 stroke-none" />
            <span className="text-[11px] text-stone-500 ml-0.5 font-semibold font-sans">{product.rating}</span>
            <span className="text-[10px] text-stone-400 ml-0.5">({product.reviewsCount})</span>
          </div>
        </div>

        {/* Title link */}
        <h3 
          onClick={() => onViewDetails(product)}
          className="text-sm font-semibold text-stone-800 hover:text-rose-600 transition cursor-pointer font-sans line-clamp-2 leading-snug mb-1.5 flex-1"
        >
          {product.name}
        </h3>

        {/* Interactive Features Badges */}
        {(product.isSpinner || product.isRoseBox || product.isBloomer) && (
          <div className="flex flex-wrap gap-1 mb-3">
            {product.isSpinner && (
              <span className="text-[8px] font-mono leading-none bg-emerald-50 text-emerald-800 border border-emerald-100 py-1 px-1.5 rounded-md font-bold">
                ⚙️ ACTIVE SPINNER
              </span>
            )}
            {product.isRoseBox && (
              <span className="text-[8px] font-mono leading-none bg-rose-50 text-rose-700 border border-rose-100 py-1 px-1.5 rounded-md font-bold">
                🎁 REVEAL DRAWER
              </span>
            )}
            {product.isBloomer && (
              <span className="text-[8px] font-mono leading-none bg-amber-50 text-amber-800 border border-amber-100 py-1 px-1.5 rounded-md font-bold">
                🌹 BLOOM PETALS
              </span>
            )}
          </div>
        )}

        {/* Pricing & Add to Cart button */}
        <div className="flex items-center justify-between pt-1 border-t border-stone-50 mt-auto">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-bold text-stone-900 font-sans">
              ₹{product.salePrice}
            </span>
            <span className="text-xs text-stone-400 line-through">
              ₹{product.price}
            </span>
          </div>

          <button
            onClick={() => !isOutOfStock && onQuickAdd(product)}
            disabled={isOutOfStock}
            className={`flex items-center justify-center p-2 rounded-full transition-all duration-300 ${
              isOutOfStock 
                ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                : 'bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white hover:shadow-sm active:scale-90'
            }`}
            title={isOutOfStock ? 'Sold out' : 'Quick add to cart'}
          >
            <ShoppingCart className="w-4 h-4 stroke-[2px]" />
          </button>
        </div>
      </div>
    </div>
  );
};
