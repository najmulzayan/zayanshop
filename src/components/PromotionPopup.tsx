import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag } from 'lucide-react';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { trackProductView } from '../pages/recommendation';
import { doc, getDoc } from 'firebase/firestore';

const PromotionPopup = () => {
  const { t, i18n } = useTranslation();
  const isBn = i18n.language === 'bn';
  const [isOpen, setIsOpen] = useState(false);
  const [popupData, setPopupData] = useState<any>(null);
  const [linkedProduct, setLinkedProduct] = useState<any>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  useEffect(() => {
    // Only show on home page
    if (location.pathname !== '/') {
      console.log('Not on home page, hiding popup');
      setIsOpen(false);
      return;
    }

    const fetchPopup = async () => {
      try {
        console.log('Fetching active popup from Firestore...');
        const allPopupsSnap = await getDocs(collection(db, 'popups'));
        console.log(`Total popups in collection: ${allPopupsSnap.size}`);
        
        // Find the first popup that is active
        const activePopupDoc = allPopupsSnap.docs.find(doc => {
          const data = doc.data();
          // Extremely flexible check
          const active = data.isActive;
          return active === true || active === 'true' || active === 1 || active === '1' || String(active).toLowerCase() === 'true';
        });

        if (activePopupDoc) {
          const data = activePopupDoc.data();
          const popupId = activePopupDoc.id;
          console.log('Active popup found:', data);
          
          setPopupData({ ...data, id: popupId });

          // Fetch the actual product details if linked
          if (data.productId) {
            try {
              const productDoc = await getDoc(doc(db, 'products', data.productId));
              if (productDoc.exists()) {
                setLinkedProduct({ id: productDoc.id, ...productDoc.data() });
              }
            } catch (err) {
              console.error('Error fetching linked product:', err);
            }
          }
          
          // Show popup immediately
          setIsOpen(true);
          console.log('Popup state set to OPEN');
        } else {
          console.log('No active popup found in Firestore');
        }
      } catch (error) {
        console.error('Error fetching popup:', error);
      }
    };

    fetchPopup();
  }, [location.pathname]);

  const handleClose = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setIsOpen(false);
    
    // Save dismissal with timestamp to localStorage
    if (popupData?.id) {
      const dismissalInfo = {
        id: popupData.id,
        timestamp: Date.now()
      };
      localStorage.setItem(`dismissedPopup_${popupData.id}`, JSON.stringify(dismissalInfo));
    }
  };

  const handleAction = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const targetId = linkedProduct?.id || popupData?.productId?.trim();
    
    if (targetId) {
      console.log(`Navigating to specific product detail page: /product/${targetId}`);
      trackProductView(targetId);
      navigate(`/product/${targetId}`);
    } else {
      console.warn('No product ID found for popup, falling back to shop');
      navigate('/shop');
    }
    
    handleClose();
  };

  // Only show if we have popup data AND a valid product ID to link to
  if (!popupData || !popupData.productId || location.pathname !== '/') return null;

  const displayTitle = isBn ? (popupData.titleBn || popupData.title) : popupData.title;
  const displaySubtitle = isBn ? (popupData.subtitleBn || popupData.subtitle) : popupData.subtitle;
  const displayButton = isBn ? (popupData.buttonTextBn || popupData.buttonText || 'এখনই কিনুন') : (popupData.buttonText || 'Shop Now');

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed bottom-6 left-6 z-[100] p-0 w-[calc(100%-3rem)] max-w-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0, x: -20 }}
            animate={{ scale: 1, opacity: 1, x: 0 }}
            exit={{ scale: 0.9, opacity: 0, x: -20 }}
            className="relative bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden border border-gray-100 flex h-32 md:h-36"
          >
            <button 
              onClick={handleClose}
              className="absolute top-2 right-2 z-20 bg-white/90 backdrop-blur-sm p-1 rounded-full hover:bg-white transition shadow-sm border border-gray-100"
            >
              <X className="h-3.5 w-3.5 text-gray-900" />
            </button>

            <div className="w-1/3 relative overflow-hidden group shrink-0">
              <button 
                onClick={handleAction}
                className="block w-full h-full text-left"
              >
                <img 
                  src={popupData.image} 
                  alt={displayTitle} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </button>
            </div>

            <div className="w-2/3 p-4 flex flex-col justify-center space-y-2">
              <div className="space-y-0.5">
                <h3 className="text-sm md:text-base font-black text-gray-900 leading-tight line-clamp-1">
                  {displayTitle}
                </h3>
                <div className="flex items-center space-x-2">
                  {popupData.price && (
                    <p className="text-sm md:text-base font-black text-primary-600">৳{popupData.price}</p>
                  )}
                  <p className="text-[10px] md:text-xs text-gray-400 font-bold uppercase tracking-wider line-clamp-1">
                    {isBn ? 'সীমিত অফার' : 'Limited Offer'}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button 
                  onClick={handleAction}
                  className="flex-1 inline-flex items-center justify-center space-x-1.5 bg-primary-600 text-white py-2.5 rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-primary-700 transition shadow-md shadow-primary-600/20"
                >
                  <ShoppingBag className="h-3 w-3" />
                  <span>{displayButton}</span>
                </button>
                
                <button 
                  onClick={handleClose}
                  className="px-3 py-2.5 text-gray-400 font-bold hover:text-gray-600 transition text-[9px] uppercase tracking-widest border border-gray-100 rounded-xl"
                >
                  {isBn ? 'বন্ধ করুন' : 'Close'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default PromotionPopup;
