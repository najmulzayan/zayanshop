import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, Truck, ShieldCheck, ArrowLeft, Plus, Minus, Share2, Zap, ArrowRight, MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import toast from 'react-hot-toast';
import { ProductCard } from '../components/ProductCard';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, query, where, getDocs, limit } from 'firebase/firestore';
import { Product } from '../data/mockData';
import { trackProductView } from './recommendation';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { t, i18n } = useTranslation();
  const isBn = i18n.language === 'bn';
  
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>();

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      setLoading(true);
      // Scroll to top on mount/id change
      window.scrollTo(0, 0);
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const productData = { id: docSnap.id, ...docSnap.data() } as Product;
          setProduct(productData);
          setSelectedImage(productData.images[0]);
          if (productData.variants) setSelectedVariant(productData.variants[0]);
          
          // Track interaction
          trackProductView(id);

          // Fetch related products
          const q = query(
            collection(db, 'products'),
            where('category', '==', productData.category),
            limit(5)
          );
          const relatedSnap = await getDocs(q);
          const relatedData = relatedSnap.docs
            .map(doc => ({ id: doc.id, ...doc.data() } as Product))
            .filter(p => p.id !== id)
            .slice(0, 4);
          setRelatedProducts(relatedData);
        } else {
          toast.error("Product not found");
          navigate('/shop');
        }
      } catch (error) {
        console.error("Error fetching product:", error);
        toast.error("Failed to load product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({
      id: product.id,
      name: product.name,
      price: product.discountPrice || product.price,
      quantity,
      image: product.images[0],
      variant: selectedVariant
    });
    toast.success(isBn ? 'কার্টে যোগ করা হয়েছে' : 'Added to cart');
  };

  const handleWhatsAppChat = () => {
    if (!product) return;
    const phoneNumber = '8801617493898'; 
    const productName = isBn ? product.nameBn : product.name;
    const productUrl = window.location.href;
    const message = isBn 
      ? `আসসালামু আলাইকুম, আমি এই প্রোডাক্টটি সম্পর্কে জানতে চাই: ${productName}\nলিঙ্ক: ${productUrl}`
      : `Hello, I'm interested in this product: ${productName}\nLink: ${productUrl}`;
    
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 md:py-6">
      <button onClick={() => navigate(-1)} className="flex items-center space-x-1 text-gray-400 hover:text-primary-600 font-bold mb-2 md:mb-4 transition text-[10px] uppercase tracking-wider">
        <ArrowLeft className="h-3 w-3" />
        <span>Back</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-10 items-start">
        {/* Image Gallery - More Compact */}
        <div className="space-y-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-square rounded-xl md:rounded-[1.5rem] overflow-hidden border border-gray-100 shadow-md w-full max-w-[320px] md:max-w-[380px] mx-auto lg:mx-0"
          >
            <img src={selectedImage} alt={product.name} className="w-full h-full object-cover" />
          </motion.div>
          <div className="flex space-x-2 overflow-x-auto pb-1 custom-scrollbar justify-center lg:justify-start">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setSelectedImage(img)}
                className={`w-10 h-10 md:w-14 md:h-14 rounded-lg overflow-hidden border-2 transition shrink-0 ${selectedImage === img ? 'border-primary-600 scale-105' : 'border-transparent hover:border-gray-200'}`}
              >
                <img src={img} alt={`${product.name} ${i}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info - Ultra Compact */}
        <div className="space-y-3 pt-0">
          <div className="space-y-1">
            {/* Brand & Category */}
            <div className="flex items-center space-x-2">
              <span className="text-primary-600 font-black text-[9px] uppercase tracking-widest">{product.brand}</span>
              <span className="text-gray-300">|</span>
              <span className="text-gray-500 font-bold text-[9px] uppercase tracking-widest">{product.category}</span>
            </div>

            {/* Title & Rating */}
            <div className="flex flex-col">
              <h1 className="text-lg md:text-2xl font-black text-gray-900 leading-tight">
                {isBn ? product.nameBn : product.name}
              </h1>
              <div className="flex items-center space-x-1.5">
                <div className="flex items-center space-x-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`h-2.5 w-2.5 md:h-3 md:w-3 ${i < Math.floor(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                  ))}
                </div>
                <span className="text-gray-400 font-bold text-[9px] uppercase tracking-tighter">({product.rating})</span>
              </div>
            </div>

            {/* Price */}
            <div className="pt-0.5">
              {product.discountPrice ? (
                <div className="flex items-baseline gap-2">
                  <span className="text-xl md:text-2xl font-black text-primary-600">৳{product.discountPrice}</span>
                  <span className="text-xs md:text-sm text-gray-400 line-through font-bold">৳{product.price}</span>
                  <span className="bg-red-500 text-white text-[9px] font-black px-1 py-0.5 rounded">
                    -{Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
                  </span>
                </div>
              ) : (
                <span className="text-xl md:text-2xl font-black text-gray-900">৳{product.price}</span>
              )}
            </div>
          </div>

          {/* Compact Description & Stock */}
          <div className="py-2 px-3 bg-gray-50 rounded-lg border-l-4 border-primary-500 space-y-1">
            <div className="flex items-center space-x-1.5">
              <div className={`h-1 w-1 rounded-full ${product.stock > 0 ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
              <span className={`font-bold text-[9px] uppercase tracking-wider ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {product.stock > 0 ? `${product.stock} In Stock` : 'Out of stock'}
              </span>
            </div>
            <p className="text-gray-600 text-[11px] md:text-xs leading-relaxed line-clamp-2">
              {isBn ? product.descriptionBn : product.description}
            </p>
          </div>

          {/* Actions Row - Ultra Compact */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {/* Quantity Selector */}
              <div className="flex items-center bg-white rounded-lg border border-gray-200 p-0.5 shrink-0">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-1 hover:bg-gray-50 rounded transition text-gray-500">
                  <Minus className="h-3 w-3 md:h-4 md:w-4" />
                </button>
                <span className="w-6 md:w-8 text-center text-xs md:text-base font-black text-gray-900">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="p-1 hover:bg-gray-50 rounded transition text-gray-500">
                  <Plus className="h-3 w-3 md:h-4 md:w-4" />
                </button>
              </div>

              {/* Wishlist Button */}
              <button className="bg-white border border-gray-200 p-2 rounded-lg hover:bg-gray-50 transition text-gray-400 hover:text-red-500 shrink-0">
                <Heart className="h-4 w-4 md:h-5 md:w-5" />
              </button>
            </div>

            {/* Add to Cart & WhatsApp Buttons - Full Width Together */}
            <div className="flex items-stretch gap-2 w-full">
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-orange-600 text-white py-2.5 md:py-3.5 rounded-lg md:rounded-xl font-black text-xs md:text-sm hover:bg-orange-700 transition shadow-md shadow-orange-600/20 flex items-center justify-center space-x-2"
              >
                <ShoppingCart className="h-3.5 w-3.5 md:h-4 md:w-4" />
                <span>{t('add_to_cart')}</span>
              </button>

              <button
                onClick={handleWhatsAppChat}
                style={{ width: '60px' }}
                className="bg-green-600 text-white rounded-lg md:rounded-xl hover:bg-green-700 transition shadow-md shadow-green-600/20 flex items-center justify-center shrink-0 group relative"
                title={isBn ? 'চ্যাট' : 'Chat'}
              >
                <MessageCircle className="h-4 w-4 md:h-5 md:w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      <div className="mt-24 border-t border-gray-100 pt-16">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-black text-gray-900 mb-2">
              {isBn ? 'সম্পর্কিত পণ্য' : 'Related Products'}
            </h2>
            <p className="text-gray-500">
              {isBn ? 'আপনার পছন্দের ক্যাটাগরি থেকে আরও কিছু পণ্য' : 'Discover more items from this category'}
            </p>
          </div>
          <Link to={`/shop?category=${product.category}`} className="text-primary-600 font-bold hover:underline flex items-center space-x-1">
            <span>{isBn ? 'সব দেখুন' : 'View All'}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
          {relatedProducts.length > 0 ? (
            relatedProducts.map((relatedProduct) => (
              <ProductCard key={relatedProduct.id} product={relatedProduct} />
            ))
          ) : (
            <p className="col-span-full text-center text-gray-500 py-10">No related products found</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
