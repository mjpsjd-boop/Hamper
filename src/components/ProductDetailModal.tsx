import React, { useState } from 'react';
import { X, Star, ShoppingCart, ShieldCheck, Heart, Truck, Sparkles } from 'lucide-react';
import { Product } from '../types';
import { InteractiveShowcase } from './InteractiveShowcase';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, selectedSize: string, selectedColor: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart
}) => {
  if (!product) return null;

  const [activeImage, setActiveImage] = useState(product.image);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>(
    product.category === 'Rings' ? 'Adjustable Size' : 'Adjustable 16+2"'
  );
  const [selectedColor, setSelectedColor] = useState<string>(
    product.category === 'Gift Boxes' ? 'Emerad Velvet Green' : 'Sterling Silver'
  );

  const discountPercent = Math.round(((product.price - product.salePrice) / product.price) * 100);
  const isOutOfStock = product.stock <= 0;

  const sizeOptions = product.category === 'Rings' 
    ? ['6', '7', '8', '9', 'Adjustable Size'] 
    : ['Adjustable 16+2"'];

  const colorOptions = product.category === 'Gift Boxes'
    ? ['Emerad Velvet Green', 'Fascinating Ruby Red']
    : ['Sterling Silver', '14k Rose Gold Plated', '18K Yellow Gold'];

  const handleAddToCartClick = () => {
    onAddToCart(product, quantity, selectedSize, selectedColor);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      {/* Container Card */}
      <div className="relative w-full max-w-4xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-stone-100 flex flex-col md:flex-row max-h-[90vh]">
        
        {/* Close Button Mobile/Desktop */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-40 p-2 text-stone-400 bg-white/80 hover:bg-stone-100 rounded-full shadow border border-stone-50 transition active:scale-90"
        >
          <X className="w-5 h-5 stroke-[2.5px]" />
        </button>

        {/* LEFT COMPONENT: Image Carousel Gallery */}
        <div className="md:w-1/2 p-6 bg-stone-50/50 overflow-y-auto">
          <div className="relative aspect-square rounded-2xl overflow-hidden border border-stone-100 bg-stone-50 shadow-inner mb-4">
            <img 
              src={activeImage} 
              alt={product.name} 
              className="w-full h-full object-cover object-center transition-all duration-300"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Thumbnail triggers */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-2 pb-2 overflow-x-auto select-none justify-center">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition ${
                    activeImage === img ? 'border-rose-500 shadow-sm' : 'border-stone-200'
                  }`}
                >
                  <img src={img} alt={`Thumb ${i}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Interactive Mechanical Simulator Area */}
          {(product.isSpinner || product.isRoseBox || product.isBloomer) && (
            <div className="mt-6">
              <InteractiveShowcase productId={product.id} />
            </div>
          )}
        </div>

        {/* RIGHT COMPONENT: Shopping options form */}
        <div className="md:w-1/2 p-6 overflow-y-auto flex flex-col">
          <div className="mb-2">
            <span className="text-[10px] font-mono font-bold tracking-widest text-emerald-800 uppercase px-2 py-0.5 bg-emerald-50 rounded border border-emerald-100">
              {product.category}
            </span>
          </div>

          <h1 className="text-xl md:text-2xl font-bold text-stone-900 font-sans leading-tight mb-2">
            {product.name}
          </h1>

          {/* Reviews Rating Stars */}
          <div className="flex items-center gap-1.5 mb-4">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`w-4 h-4 fill-amber-400 stroke-none ${
                    i < Math.floor(product.rating) ? 'opacity-100' : 'opacity-30'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-stone-500 font-bold ml-1">{product.rating}</span>
            <span className="text-xs text-stone-400">| {product.reviewsCount} verified reviews</span>
          </div>

          {/* Price display and discount banners */}
          <div className="flex items-baseline gap-3 p-3 bg-stone-50 rounded-xl mb-6">
            <span className="text-2xl font-black text-rose-600 font-sans">
              ₹{product.salePrice}
            </span>
            <span className="text-sm text-stone-400 line-through">
              ₹{product.price}
            </span>
            {discountPercent > 0 && (
              <span className="ml-auto bg-rose-600 px-2.5 py-0.5 rounded-full text-[10px] font-black text-white uppercase tracking-wider shadow-sm animate-pulse">
                Save {discountPercent}% Instant
              </span>
            )}
          </div>

          {/* Rich text description scroll */}
          <p className="text-sm text-stone-600 leading-relaxed font-normal font-sans mb-6">
            {product.description}
          </p>

          {/* Custom sizing toggle selectors */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5 font-mono">
                Select Style Metal Plating:
              </label>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                      selectedColor === color
                        ? 'border-rose-500 bg-rose-50/50 text-rose-700'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5 font-mono">
                Sizing Scale (US Code):
              </label>
              <div className="flex flex-wrap gap-2">
                {sizeOptions.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition ${
                      selectedSize === size
                        ? 'border-rose-500 bg-rose-50/50 text-rose-700'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    Size {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bullet specifications list */}
          <div className="border-t border-stone-100 pt-4 mb-6">
            <h4 className="text-xs font-bold uppercase tracking-widest text-stone-500 font-mono mb-2.5">
              Premium Specifications
            </h4>
            <ul className="text-xs text-stone-600 space-y-1.5 list-disc pl-4 font-sans font-medium">
              {product.features.map((feat, i) => (
                <li key={i}>{feat}</li>
              ))}
            </ul>
          </div>

          {/* Purchase quantity bar & Add buttons */}
          <div className="mt-auto pt-4 border-t border-stone-100 flex items-center gap-4">
            <div className="flex h-11 items-center bg-stone-100 rounded-xl py-1 px-1.5">
              <button
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                className="w-8 h-8 rounded-lg font-bold text-stone-600 hover:bg-white active:scale-90 transition"
              >
                -
              </button>
              <span className="w-10 text-center text-sm font-bold text-stone-800">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(prev => Math.min(product.stock, prev + 1))}
                className="w-8 h-8 rounded-lg font-bold text-stone-600 hover:bg-white active:scale-90 transition"
                disabled={quantity >= product.stock}
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCartClick}
              disabled={isOutOfStock}
              className={`flex-1 h-11 flex items-center justify-center gap-2 rounded-xl text-sm font-bold text-white shadow-md transition-all duration-300 ${
                isOutOfStock
                  ? 'bg-stone-300 text-stone-400 cursor-not-allowed shadow-none'
                  : 'bg-rose-600 hover:bg-rose-700 active:scale-98 hover:shadow-lg'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              {isOutOfStock ? 'Sold Out' : `Add to Bag - ₹${(product.salePrice * quantity)}`}
            </button>
          </div>

          {/* Guarantee Badges */}
          <div className="grid grid-cols-2 gap-2 mt-4 text-[10px] text-stone-500 font-sans">
            <div className="flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-rose-500" />
              <span>Fast Kashmir Delivery 🌸</span>
            </div>
            <div className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-rose-500" />
              <span>Beautiful Hand-Packed Parcels</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
