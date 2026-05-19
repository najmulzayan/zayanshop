import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, ChevronDown, SlidersHorizontal, Grid, List as ListIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../lib/utils';
import { ProductCard } from '../components/ProductCard';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Product } from '../data/mockData';

const CATEGORIES = ['Electronics', 'Fashion', 'Home', 'Beauty', 'Gadgets', 'Groceries', 'Accessories'];
const BRANDS = ['Sony', 'Apple', 'Yellow', 'Apex', 'Logitech', 'Bata', 'Samsung'];

const Shop = () => {
  const { t, i18n } = useTranslation();
  const isBn = i18n.language === 'bn';
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  const categoryFilter = searchParams.get('category');
  const searchFilter = searchParams.get('search');
  const [searchQuery, setSearchQuery] = useState(searchFilter || '');
  const [priceRange, setPriceRange] = useState([0, 20000]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);

  // Update searchQuery when URL param changes
  useEffect(() => {
    if (searchFilter) {
      setSearchQuery(searchFilter);
    }
  }, [searchFilter]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'products'));
        const productsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];
        setProducts(productsData);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesCategory = !categoryFilter || p.category === categoryFilter;
    const matchesSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.nameBn && p.nameBn.includes(searchQuery));
    const matchesPrice = p.price >= priceRange[0] && p.price <= priceRange[1];
    const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(p.brand);
    return matchesCategory && matchesSearch && matchesPrice && matchesBrand;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2">{t('shop')}</h1>
          <p className="text-gray-500">Showing {filteredProducts.length} results</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="relative flex-1 md:w-64">
            <input
              type="text"
              placeholder={t('search_placeholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-100 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm"
            />
            <Search className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 bg-white border border-gray-100 px-6 py-3 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 transition shadow-sm"
          >
            <SlidersHorizontal className="h-5 w-5" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Sidebar Filters */}
        <aside className={cn(
          "lg:w-64 space-y-10 lg:block",
          showFilters ? "block" : "hidden"
        )}>
          {/* Categories */}
          <div>
            <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center justify-between">
              <span>Categories</span>
              <ChevronDown className="h-4 w-4" />
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              <button
                onClick={() => setSearchParams({})}
                className={`block w-full text-left px-4 py-2 rounded-xl transition text-sm ${!categoryFilter ? 'bg-primary-600 text-white font-bold' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                All Categories
              </button>
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSearchParams({ category: cat })}
                  className={`block w-full text-left px-4 py-2 rounded-xl transition text-sm ${categoryFilter === cat ? 'bg-primary-600 text-white font-bold' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Brands */}
          <div>
            <h3 className="text-lg font-black text-gray-900 mb-6">Brands</h3>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {BRANDS.map(brand => (
                <label key={brand} className="flex items-center space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(brand)}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedBrands([...selectedBrands, brand]);
                      else setSelectedBrands(selectedBrands.filter(b => b !== brand));
                    }}
                    className="w-5 h-5 rounded-lg border-gray-200 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-gray-600 group-hover:text-gray-900 transition font-medium text-sm">{brand}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <h3 className="text-lg font-black text-gray-900 mb-6">Price Range</h3>
            <div className="space-y-4">
              <input
                type="range"
                min="0"
                max="20000"
                step="500"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-primary-600"
              />
              <div className="flex items-center justify-between text-xs font-bold text-gray-600">
                <span>৳0</span>
                <span className="bg-primary-50 text-primary-600 px-3 py-1 rounded-full">Up to ৳{priceRange[1]}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-[2.5rem] border border-gray-100">
              <div className="text-6xl mb-6">🔍</div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500">Try adjusting your filters or search query</p>
              <button 
                onClick={() => {
                  setSearchParams({});
                  setSearchQuery('');
                  setPriceRange([0, 20000]);
                  setSelectedBrands([]);
                }}
                className="mt-8 bg-primary-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-primary-700 transition"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
