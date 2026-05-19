import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, Eye } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { trackProductView } from '../pages/recommendation';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    nameBn: string;
    price: number;
    discountPrice?: number;
    images: string[];
    rating: number;
    category: string;
    brand: string;
  };
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { t, i18n } = useTranslation();
  const isBn = i18n.language === 'bn';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({
      id: product.id,
      name: product.name,
      price: product.discountPrice || product.price,
      quantity: 1,
      image: product.images[0]
    });
    toast.success(isBn ? 'কার্টে যোগ করা হয়েছে' : 'Added to cart');
  };

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-500 flex flex-col h-full">
      <Link 
        to={`/product/${product.id}`} 
        onClick={() => trackProductView(product.id)}
        className="block relative aspect-[4/5] overflow-hidden bg-gray-50"
      >
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        {product.discountPrice && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-lg">
            -{Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
          </div>
        )}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center space-x-3 backdrop-blur-[2px]">
          <button className="bg-white p-3 rounded-2xl hover:bg-primary-600 hover:text-white transition-all duration-300 shadow-xl translate-y-4 group-hover:translate-y-0">
            <Eye className="h-5 w-5" />
          </button>
          <button className="bg-white p-3 rounded-2xl hover:bg-red-500 hover:text-white transition-all duration-300 shadow-xl translate-y-4 group-hover:translate-y-0 delay-75">
            <Heart className="h-5 w-5" />
          </button>
        </div>
      </Link>

      <div className="p-3 flex flex-col">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[9px] font-black text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded uppercase tracking-wider">
            {product.category}
          </span>
          <div className="flex items-center space-x-1">
            <Star className="h-2.5 w-2.5 text-yellow-500 fill-yellow-500" />
            <span className="text-[9px] font-black text-gray-600">{product.rating}</span>
          </div>
        </div>

        <div className="mb-1.5">
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block leading-none mb-0.5">{product.brand}</span>
          <Link 
            to={`/product/${product.id}`} 
            className="block text-gray-900 font-black hover:text-orange-600 transition-colors line-clamp-2 text-xs md:text-sm leading-tight"
          >
            {isBn ? product.nameBn : product.name}
          </Link>
        </div>
        
        <div className="flex items-center justify-between mt-1">
          <div className="flex flex-col">
            {product.discountPrice ? (
              <div className="flex flex-col -space-y-1">
                <span className="text-base font-black text-gray-900">৳{product.discountPrice}</span>
                <span className="text-[9px] text-gray-400 line-through font-bold">৳{product.price}</span>
              </div>
            ) : (
              <span className="text-base font-black text-gray-900">৳{product.price}</span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            className="bg-orange-500 text-white p-2 rounded-lg hover:bg-orange-600 transition-all duration-300 shadow-sm active:scale-90 group/btn"
          >
            <ShoppingCart className="h-4 w-4 group-hover/btn:scale-110 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};
