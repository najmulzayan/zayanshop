import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Search, Menu, X, Heart, LogOut, Globe, ChevronRight, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { useTranslation } from 'react-i18next';
import { auth } from '../lib/firebase';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const Navbar = () => {
  const { user, profile, isAdmin } = useAuth();
  const { items } = useCart();
  const { settings } = useSettings();
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isBn = i18n.language === 'bn';

  // Close sidebar when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  // Prevent body scroll when sidebar is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'bn' ? 'en' : 'bn';
    i18n.changeLanguage(newLang);
  };

  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      {/* Announcement Bar */}
      {settings?.showAnnouncement && (
        <div className="bg-primary-600 text-white py-2 px-4 text-center">
          <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em] animate-pulse">
            {isBn ? settings.announcementBn : settings.announcement}
          </p>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-2">
          {/* Logo */}
          <Link to="/" className="flex items-center shrink-0 group">
            {settings?.logo ? (
              <img src={settings.logo} alt={isBn ? settings.shopNameBn : settings.shopName} className="h-8 md:h-10 w-auto object-contain" />
            ) : (
              <span className="text-xl md:text-3xl font-black tracking-tighter text-primary-600 drop-shadow-sm transition-transform group-hover:scale-105">
                {isBn ? (
                  <>
                    {settings?.shopNameBn?.split(' ')[0]}<span className="text-gray-900">{settings?.shopNameBn?.split(' ').slice(1).join(' ')}</span>
                  </>
                ) : (
                  <>
                    {settings?.shopName?.split(' ')[0]}<span className="text-gray-900">{settings?.shopName?.split(' ').slice(1).join(' ')}</span>
                  </>
                )}
              </span>
            )}
          </Link>

          {/* Search Bar - Clean Style with Orange Border */}
          <form onSubmit={handleSearch} className="flex-1 max-w-xs md:max-w-xl mx-2 md:mx-10">
            <motion.div 
              className="relative group"
              whileTap={{ scale: 0.99 }}
            >
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('search_placeholder')}
                  className="w-full pl-10 md:pl-14 pr-12 md:pr-36 py-2 md:py-3 text-sm md:text-lg font-bold rounded-xl md:rounded-2xl bg-white border-2 border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/10 transition-all shadow-sm placeholder:text-gray-400 text-gray-900"
                />
                <Search className="absolute left-3 md:left-5 top-1/2 -translate-y-1/2 h-4 md:h-6 w-4 md:w-6 text-primary-500 group-focus-within:scale-110 transition-transform duration-300" />
                <button 
                  type="submit" 
                  className="absolute right-1.5 md:right-2 top-1/2 -translate-y-1/2 bg-primary-600 text-white px-4 md:px-8 py-1.5 md:py-2 rounded-lg md:rounded-xl text-[10px] md:text-base font-black uppercase tracking-tight hover:bg-primary-700 transition-all active:scale-95 hidden sm:flex items-center justify-center"
                >
                  {i18n.language === 'bn' ? 'খুঁজুন' : 'Search'}
                </button>
              </div>
            </motion.div>
          </form>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center space-x-6">
            <button onClick={toggleLanguage} className="flex items-center space-x-1 text-gray-600 hover:text-primary-600">
              <Globe className="h-5 w-5" />
              <span className="text-sm font-medium">{i18n.language === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>

            <Link to="/shop" className="text-gray-600 hover:text-primary-600 font-medium">{t('shop')}</Link>
            
            <Link to="/cart" className="relative text-gray-600 hover:text-primary-600">
              <ShoppingCart className="h-6 w-6" />
              {items.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {items.length}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center space-x-4">
                <Link to="/account" className="flex items-center space-x-2 text-primary-600">
                  <User className="h-6 w-6" />
                  <span className="text-sm font-medium hidden lg:block">{profile?.displayName || 'User'}</span>
                </Link>
                <button onClick={() => auth.signOut()} className="text-gray-600 hover:text-red-600">
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="bg-primary-600 text-white px-6 py-2 rounded-full font-medium hover:bg-primary-700 transition">
                {t('login')}
              </Link>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="md:hidden flex items-center space-x-2">
            <Link to="/cart" className="relative text-gray-600">
              <ShoppingCart className="h-6 w-6" />
              {items.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary-600 text-white text-[10px] rounded-full h-4 w-4 flex items-center justify-center">
                  {items.length}
                </span>
              )}
            </Link>
            <button onClick={() => setIsOpen(true)} className="text-gray-600 p-1">
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar Menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] md:hidden"
            />

            {/* Sidebar Content */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-[80%] max-w-xs bg-white z-[70] shadow-2xl md:hidden flex flex-col"
            >
              {/* Sidebar Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <span className="text-2xl font-black tracking-tighter text-primary-600">
                  {isBn ? (
                    <>
                      {settings?.shopNameBn?.split(' ')[0]}<span className="text-gray-900">{settings?.shopNameBn?.split(' ').slice(1).join(' ')}</span>
                    </>
                  ) : (
                    <>
                      {settings?.shopName?.split(' ')[0]}<span className="text-gray-900">{settings?.shopName?.split(' ').slice(1).join(' ')}</span>
                    </>
                  )}
                </span>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition text-gray-500"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Sidebar Links */}
              <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
                <Link to="/shop" className="flex items-center justify-between p-4 rounded-2xl hover:bg-primary-50 text-gray-700 font-bold transition group">
                  <div className="flex items-center space-x-3">
                    <div className="bg-gray-100 p-2 rounded-xl group-hover:bg-primary-100 group-hover:text-primary-600 transition">
                      <ShoppingCart className="h-5 w-5" />
                    </div>
                    <span>{t('shop')}</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </Link>

                <button 
                  onClick={toggleLanguage} 
                  className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-primary-50 text-gray-700 font-bold transition group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="bg-gray-100 p-2 rounded-xl group-hover:bg-primary-100 group-hover:text-primary-600 transition">
                      <Globe className="h-5 w-5" />
                    </div>
                    <span>{i18n.language === 'bn' ? 'English' : 'বাংলা'}</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </button>

                {user ? (
                  <>
                    <Link to="/account" className="flex items-center justify-between p-4 rounded-2xl hover:bg-primary-50 text-gray-700 font-bold transition group">
                      <div className="flex items-center space-x-3">
                        <div className="bg-gray-100 p-2 rounded-xl group-hover:bg-primary-100 group-hover:text-primary-600 transition">
                          <User className="h-5 w-5" />
                        </div>
                        <span>{t('account')}</span>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                    </Link>
                  </>
                ) : (
                  <Link to="/login" className="flex items-center justify-between p-4 rounded-2xl bg-primary-600 text-white font-black transition shadow-lg shadow-primary-600/20">
                    <div className="flex items-center space-x-3">
                      <User className="h-5 w-5" />
                      <span>{t('login')}</span>
                    </div>
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                )}
              </div>

              {/* Sidebar Footer */}
              {user && (
                <div className="p-6 border-t border-gray-100">
                  <button 
                    onClick={() => auth.signOut()} 
                    className="w-full flex items-center justify-center space-x-2 p-4 rounded-2xl bg-red-50 text-red-600 font-bold hover:bg-red-100 transition"
                  >
                    <LogOut className="h-5 w-5" />
                    <span>{t('logout')}</span>
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
};
