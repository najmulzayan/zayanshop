import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import PromotionPopup from './components/PromotionPopup';
import { Hammer, ShieldCheck } from 'lucide-react';
import './pages/i18n';

// Pages (to be created)
const Home = React.lazy(() => import('./pages/Home'));
const Shop = React.lazy(() => import('./pages/Shop'));
const ProductDetail = React.lazy(() => import('./pages/ProductDetail'));
const Cart = React.lazy(() => import('./pages/Cart'));
const Checkout = React.lazy(() => import('./pages/Checkout'));
const Account = React.lazy(() => import('./pages/Account'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const Login = React.lazy(() => import('./pages/Login'));
const Register = React.lazy(() => import('./pages/Register'));

const MaintenanceMode = () => (
  <div className="h-screen w-full flex flex-col items-center justify-center bg-white p-6 text-center">
    <div className="bg-primary-50 p-8 rounded-[3rem] shadow-xl shadow-primary-600/10 mb-8 animate-bounce">
      <Hammer className="h-20 w-20 text-primary-600" />
    </div>
    <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tighter">Under Maintenance</h1>
    <p className="text-gray-500 font-medium max-w-md leading-relaxed">
      We're currently updating our store to provide you with a better shopping experience. 
      Please check back in a few minutes!
    </p>
    <div className="mt-12 flex items-center space-x-2 text-primary-600 font-black uppercase tracking-widest text-xs">
      <ShieldCheck className="h-4 w-4" />
      <span>Secure System Update</span>
    </div>
  </div>
);

const AppContent = () => {
  const { settings } = useSettings();
  const { isAdmin } = useAuth();
  const location = useLocation();

  // Apply Primary Color
  useEffect(() => {
    if (settings?.primaryColor) {
      document.documentElement.style.setProperty('--color-primary-600', settings.primaryColor);
      document.documentElement.style.setProperty('--color-primary-500', settings.primaryColor);
      document.documentElement.style.setProperty('--color-primary-700', settings.primaryColor);
    }
  }, [settings?.primaryColor]);

  if (settings?.maintenanceMode && !isAdmin && !location.pathname.startsWith('/admin') && !location.pathname.startsWith('/login')) {
    return <MaintenanceMode />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <React.Suspense fallback={<div className="h-screen flex items-center justify-center">Loading...</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route 
              path="/checkout" 
              element={<ProtectedRoute><Checkout /></ProtectedRoute>} 
            />
            <Route 
              path="/account/*" 
              element={<ProtectedRoute><Account /></ProtectedRoute>} 
            />
            <Route 
              path="/admin/*" 
              element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} 
            />
          </Routes>
        </React.Suspense>
      </main>
      <Footer />
    </div>
  );
};

const ProtectedRoute = ({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) => {
  const { user, isAdmin, loading } = useAuth();
  
  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  );

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (adminOnly && !isAdmin) {
    console.warn('Access denied: User is not an admin', user.email);
    toast.error('You do not have permission to access the Admin Panel');
    return <Navigate to="/" />;
  }

  return <>{children}</>;
};

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <CartProvider>
          <Router>
            <ScrollToTop />
            <PromotionPopup />
            <AppContent />
            <Toaster position="bottom-right" />
          </Router>
        </CartProvider>
      </SettingsProvider>
    </AuthProvider>
  );
}
