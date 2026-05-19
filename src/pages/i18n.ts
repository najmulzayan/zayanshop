import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "home": "Home",
      "shop": "Shop",
      "cart": "Cart",
      "wishlist": "Wishlist",
      "account": "Account",
      "search_placeholder": "Search for products...",
      "featured_products": "Featured Products",
      "categories": "Categories",
      "add_to_cart": "Add to Cart",
      "buy_now": "Buy Now",
      "trending": "Trending",
      "flash_sale": "Flash Sale",
      "login": "Login",
      "register": "Register",
      "logout": "Logout",
      "admin_panel": "Admin Panel",
      "order_history": "Order History",
      "track_order": "Track Order",
      "checkout": "Checkout",
      "bengali": "বাংলা",
      "english": "English"
    }
  },
  bn: {
    translation: {
      "home": "হোম",
      "shop": "শপ",
      "cart": "কার্ট",
      "wishlist": "উইশলিস্ট",
      "account": "অ্যাকাউন্ট",
      "search_placeholder": "পণ্য খুঁজুন...",
      "featured_products": "সেরা পণ্য",
      "categories": "ক্যাটাগরি",
      "add_to_cart": "কার্টে যোগ করুন",
      "buy_now": "এখনই কিনুন",
      "trending": "ট্রেন্ডিং",
      "flash_sale": "ফ্ল্যাশ সেল",
      "login": "লগইন",
      "register": "রেজিস্টার",
      "logout": "লগআউট",
      "admin_panel": "অ্যাডমিন প্যানেল",
      "order_history": "অর্ডার হিস্ট্রি",
      "track_order": "অর্ডার ট্র্যাক",
      "checkout": "চেকআউট",
      "bengali": "বাংলা",
      "english": "English"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'bn',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
