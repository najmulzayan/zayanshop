import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue } from 'motion/react';
import { ArrowRight, ShoppingBag, Truck, ShieldCheck, Headphones, Zap, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ProductCard } from '../components/ProductCard';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, getDocs, limit, query, where, orderBy, getDoc, doc, startAfter, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { Product } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { scoreProducts } from './recommendation';

const SLIDES = [
  {
    id: 1,
    title: 'Premium Wireless Headphones',
    titleBn: 'প্রিমিয়াম ওয়্যারলেস হেডফোন',
    subtitle: 'Experience the best sound quality with our new collection.',
    subtitleBn: 'আমাদের নতুন কালেকশনের সাথে সেরা সাউন্ড কোয়ালিটির অভিজ্ঞতা নিন।',
    image: 'https://i.supaimg.com/2a839c72-f08b-465f-8dc1-81f3d3866867/e1d3f39a-03a1-4143-90f3-c4ba080d68a2.png',
    price: 4500,
    discountPrice: 3800,
    discount: '15% Off',
    discountBn: '১৫% ছাড়',
    color: 'from-orange-600/40 to-orange-900/80',
    link: '/product/1'
  },
  {
    id: 2,
    title: 'Smart Watch Series 7',
    titleBn: 'স্মার্ট ওয়াচ সিরিজ ৭',
    subtitle: 'Stay connected and healthy with the latest technology.',
    subtitleBn: 'সর্বশেষ প্রযুক্তির সাথে সংযুক্ত এবং সুস্থ থাকুন।',
    image: 'https://i.supaimg.com/2a839c72-f08b-465f-8dc1-81f3d3866867/0e76152e-2e59-454a-a6e4-0df28650c095.png',
    price: 12000,
    discountPrice: 9500,
    discount: '20% Off',
    discountBn: '২০% ছাড়',
    color: 'from-amber-600/40 to-amber-900/80',
    link: '/product/2'
  },
  {
    id: 3,
    title: 'New Fashion Collection',
    titleBn: 'নতুন ফ্যাশন কালেকশন',
    subtitle: 'Upgrade your style with our premium cotton shirts.',
    subtitleBn: 'আমাদের প্রিমিয়াম কটন শার্টের সাথে আপনার স্টাইল আপগ্রেড করুন।',
    image: 'https://i.supaimg.com/2a839c72-f08b-465f-8dc1-81f3d3866867/2649ca31-7666-44cc-8e5e-d2a6ce3986ed.png',
    price: 1500,
    discountPrice: 1200,
    discount: 'Hot Deal',
    discountBn: 'সেরা অফার',
    color: 'from-orange-600/40 to-orange-900/80',
    link: '/shop?category=Fashion'
  }
];

const CATEGORIES = [
  { name: 'Birthday Cake', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&h=600&fit=crop' },
  { name: 'Biscuit', image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&h=600&fit=crop' },
  { name: 'Gift Box', image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&h=600&fit=crop' },
  { name: 'Drink', image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&h=600&fit=crop' },
  { name: 'Watch', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&h=600&fit=crop' },
  { name: 'Fruits', image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600&h=600&fit=crop' },
  { name: 'Sweets', image: 'https://images.unsplash.com/photo-1589119908995-c6837fa14848?w=600&h=600&fit=crop' }
];

const Home = () => {
  const { t, i18n } = useTranslation();
  const isBn = i18n.language === 'bn';
  const { isAdmin } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const observerTarget = useRef<HTMLDivElement>(null);

  const fetchProducts = async (isInitial = false) => {
    if (loadingMore || (!isInitial && !hasMore)) return;
    
    if (isInitial) setLoading(true);
    else setLoadingMore(true);

    try {
      let q = query(collection(db, 'products'), limit(8));
      
      if (!isInitial && lastDoc) {
        q = query(collection(db, 'products'), startAfter(lastDoc), limit(8));
      }

      const querySnapshot = await getDocs(q);
      const productsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];

      const lastVisible = querySnapshot.docs[querySnapshot.docs.length - 1];
      setLastDoc(lastVisible || null);
      setHasMore(querySnapshot.docs.length === 8);

      // Apply personalization and randomization to the new batch
      const scoredBatch = scoreProducts(productsData);
      
      if (isInitial) {
        setFeaturedProducts(scoredBatch);
      } else {
        setFeaturedProducts(prev => [...prev, ...scoredBatch]);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'home_products');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Settings
        const settingsSnap = await getDoc(doc(db, 'settings', 'global'));
        if (settingsSnap.exists()) {
          setSettings(settingsSnap.data());
        }

        // Fetch Banners
        const bannersQuery = query(collection(db, 'banners'));
        const bannersSnapshot = await getDocs(bannersQuery);
        const bannersData = bannersSnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter((b: any) => b.isActive)
          .sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
        setBanners(bannersData);

        // Fetch Categories
        const categoriesSnapshot = await getDocs(collection(db, 'categories'));
        const categoriesData = categoriesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setCategories(categoriesData);

      // Initial Products Fetch
      const fetchInitialData = async () => {
        try {
          // Fetch Active Popup Product first to feature it
          const popupSnap = await getDocs(collection(db, 'popups'));
          let popupProductId = null;
          const activePopup = popupSnap.docs.find(doc => {
            const data = doc.data();
            return data.isActive === true || data.isActive === 'true' || data.isActive === 1 || data.isActive === '1';
          });
          
          if (activePopup) {
            popupProductId = activePopup.data().productId;
          }

          let q = query(collection(db, 'products'), limit(8));
          const querySnapshot = await getDocs(q);
          let productsData = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Product[];

          // If we have a popup product, make sure it's at the top
          if (popupProductId) {
            const popupProductIndex = productsData.findIndex(p => p.id === popupProductId);
            if (popupProductIndex > -1) {
              const [popupProduct] = productsData.splice(popupProductIndex, 1);
              productsData.unshift(popupProduct);
            } else {
              // If not in current batch, fetch it specifically
              const productDoc = await getDoc(doc(db, 'products', popupProductId));
              if (productDoc.exists()) {
                const popupProduct = { id: productDoc.id, ...productDoc.data() } as Product;
                productsData.unshift(popupProduct);
                // Keep the list at 8 items for consistency
                if (productsData.length > 8) productsData.pop();
              }
            }
          }

          const lastVisible = querySnapshot.docs[querySnapshot.docs.length - 1];
          setLastDoc(lastVisible || null);
          setHasMore(querySnapshot.docs.length === 8);

          const scoredBatch = scoreProducts(productsData);
          setFeaturedProducts(scoredBatch);
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, 'home_products_initial');
        } finally {
          setLoading(false);
        }
      };

      await fetchInitialData();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'home_data');
      setLoading(false);
    }
  };

    fetchData();
  }, []);

  // Intersection Observer for Infinite Scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loading && !loadingMore) {
          fetchProducts();
        }
      },
      { threshold: 0.1 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, lastDoc]);

  useEffect(() => {
    const slideCount = banners.length > 0 ? banners.length : SLIDES.length;
    if (currentSlide >= slideCount) {
      setCurrentSlide(0);
    }
  }, [banners, currentSlide]);

  useEffect(() => {
    const slideCount = banners.length > 0 ? banners.length : SLIDES.length;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideCount);
    }, 2500);
    return () => clearInterval(timer);
  }, [banners]);

  const nextSlide = () => {
    const slideCount = banners.length > 0 ? banners.length : SLIDES.length;
    setCurrentSlide((prev) => (prev + 1) % slideCount);
  };
  
  const prevSlide = () => {
    const slideCount = banners.length > 0 ? banners.length : SLIDES.length;
    setCurrentSlide((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const activeSlides = banners.length > 0 ? banners : SLIDES;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };
  
  // Categories Marquee Logic
  const x = useMotionValue(0);
  const [isInteracting, setIsInteracting] = useState(false);

  useEffect(() => {
    let animationFrame: number;
    const scrollSpeed = 0.4;
    
    const move = () => {
      if (!isInteracting) {
        const currentX = x.get();
        const itemWidth = window.innerWidth < 768 ? 70 + 16 : 100 + 32;
        const activeCategories = categories.length > 0 ? categories : CATEGORIES;
        const totalWidth = activeCategories.length * itemWidth;
        
        let nextX = currentX - scrollSpeed;
        if (nextX <= -totalWidth) {
          nextX = 0;
        }
        x.set(nextX);
      }
      animationFrame = requestAnimationFrame(move);
    };
    
    animationFrame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(animationFrame);
  }, [isInteracting, x, categories]);

  const handleDrag = () => {
    const itemWidth = window.innerWidth < 768 ? 70 + 16 : 100 + 32;
    const activeCategories = categories.length > 0 ? categories : CATEGORIES;
    const totalWidth = activeCategories.length * itemWidth;
    const currentX = x.get();
    
    if (currentX > 0) {
      x.set(currentX - totalWidth);
    } else if (currentX < -totalWidth) {
      x.set(currentX + totalWidth);
    }
  };

  return (
    <div className="pb-20">
      {/* Hero Slider Section - Optimized Height & Smooth Animation */}
      <section className="relative h-[220px] md:h-[420px] overflow-hidden bg-gray-100 shadow-lg mt-[10px]">
        <AnimatePresence initial={false}>
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '-100%' }}
            transition={{ 
              duration: 0.3, 
              ease: [0.4, 0, 0.2, 1]
            }}
            className="absolute inset-0"
          >
            {activeSlides[currentSlide] && (
              <img
                src={activeSlides[currentSlide].image}
                alt="Hero"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Slider Controls */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex space-x-2">
          {activeSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`h-1 md:h-1.5 transition-all rounded-full ${currentSlide === i ? 'w-6 md:w-10 bg-primary-500' : 'w-2 md:w-3 bg-white/30'}`}
            />
          ))}
        </div>

        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2 md:p-4 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 transition-all hidden lg:flex items-center justify-center group"
        >
          <ChevronLeft className="h-5 w-5 md:h-7 md:w-7 group-hover:-translate-x-1 transition-transform" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2 md:p-4 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 transition-all hidden lg:flex items-center justify-center group"
        >
          <ChevronRight className="h-5 w-5 md:h-7 md:w-7 group-hover:translate-x-1 transition-transform" />
        </button>
      </section>

      {/* Categories - Below Slider */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden mt-[10px]">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-xl md:text-3xl font-black text-gray-900 mb-1">{t('categories')}</h2>
            <p className="text-xs md:text-sm text-gray-500">Explore our wide range of categories</p>
          </div>
          <Link to="/categories" className="text-primary-600 text-sm font-bold hover:underline flex items-center space-x-1">
            <span>View All</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Auto-sliding & Draggable Marquee */}
        <div className="overflow-hidden relative cursor-grab active:cursor-grabbing py-4">
          <motion.div 
            className="flex gap-4 md:gap-8"
            style={{ x }}
            drag="x"
            onDragStart={() => setIsInteracting(true)}
            onDragEnd={() => setIsInteracting(false)}
            onDrag={handleDrag}
            onMouseEnter={() => setIsInteracting(true)}
            onMouseLeave={() => setIsInteracting(false)}
            whileTap={{ cursor: 'grabbing' }}
          >
            {[...(categories.length > 0 ? categories : CATEGORIES), ...(categories.length > 0 ? categories : CATEGORIES), ...(categories.length > 0 ? categories : CATEGORIES)].map((cat, i) => (
              <Link
                key={i}
                to={`/shop?category=${cat.name}`}
                className="flex flex-col items-center space-y-2 group flex-shrink-0"
              >
                <div className="w-[70px] h-[70px] md:w-[100px] md:h-[100px] relative rounded-full overflow-hidden border border-gray-100 group-hover:border-primary-500 transition-all duration-500 group-hover:scale-105">
                  {cat.image ? (
                    <img 
                      src={cat.image} 
                      alt={cat.name} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl md:text-4xl bg-gray-100">
                      {cat.icon || '📦'}
                    </div>
                  )}
                </div>
                <span className="text-[10px] md:text-sm font-black text-gray-800 uppercase tracking-tighter group-hover:text-primary-600 transition-colors">
                  {cat.name}
                </span>
              </Link>
            ))}
          </motion.div>
          <div className="absolute inset-y-0 left-0 w-12 md:w-32 bg-gradient-to-r from-gray-50 to-transparent z-10 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-12 md:w-32 bg-gradient-to-l from-gray-50 to-transparent z-10 pointer-events-none" />
        </div>
      </section>


      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-black text-gray-900 mb-2">{t('featured_products')}</h2>
            <p className="text-gray-500">Handpicked items just for you</p>
          </div>
          <Link to="/shop" className="text-primary-600 font-bold hover:underline flex items-center space-x-1">
            <span>Shop All</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
          
          {loading && (
            [...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-100 animate-pulse rounded-3xl h-80"></div>
            ))
          )}
        </div>

        {/* Infinite Scroll Loader */}
        <div ref={observerTarget} className="mt-10 flex justify-center">
          {loadingMore && (
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
              <p className="text-gray-500 font-bold animate-pulse">Loading more products...</p>
            </div>
          )}
          {!hasMore && featuredProducts.length > 0 && (
            <p className="text-gray-400 font-medium italic">You've reached the end of our collection ✨</p>
          )}
        </div>
      </section>

    </div>
  );
};

export default Home;
