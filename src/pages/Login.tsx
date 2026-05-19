import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { LogIn, Mail, Lock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const { t, i18n } = useTranslation();
  const isBn = i18n.language === 'bn';
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      const isAdminUser = email.toLowerCase() === 'sorujj61@gmail.com';
      const role = isAdminUser ? 'Admin' : 'User';
      toast.success(isBn ? `লগইন সফল হয়েছে (${role})` : `Login successful (${role})`);
      
      if (isAdminUser) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (error: any) {
      console.error('Login Error:', error);
      let message = isBn ? 'লগইন ব্যর্থ হয়েছে' : 'Login failed';
      
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        message = isBn ? 'ভুল ইমেইল বা পাসওয়ার্ড' : 'Invalid email or password';
      } else if (error.code === 'auth/invalid-email') {
        message = isBn ? 'অকার্যকর ইমেইল ঠিকানা' : 'Invalid email address';
      } else if (error.code === 'auth/user-disabled') {
        message = isBn ? 'এই অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে' : 'This account has been disabled';
      } else if (error.code === 'auth/configuration-not-found') {
        message = isBn ? 'ফায়ারবেস কনসোলে Authentication সেটআপ করা হয়নি। অনুগ্রহ করে "Email/Password" এনাবল করুন।' : 'Firebase Auth not configured. Please enable "Email/Password" in Firebase Console.';
      } else {
        message = `${message}: ${error.message}`;
      }
      
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast.success(isBn ? 'লগইন সফল হয়েছে' : 'Login successful');
      navigate('/');
    } catch (error: any) {
      if (error.code === 'auth/user-cancelled' || error.code === 'auth/popup-closed-by-user') {
        // User closed the popup, no need to show an error message
        return;
      }
      console.error('Google Login Error:', error);
      toast.error(`${isBn ? 'লগইন ব্যর্থ হয়েছে' : 'Login failed'}: ${error.message}`);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-2xl shadow-gray-200 w-full max-w-md border border-gray-100"
      >
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-gray-900 mb-3">{t('login')}</h1>
          <p className="text-gray-500">Welcome back! Please login to your account.</p>
        </div>

        <form className="space-y-6 mb-8" onSubmit={handleEmailLogin}>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
              />
              <Mail className="absolute left-4 top-4 h-6 w-6 text-gray-400" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
              />
              <Lock className="absolute left-4 top-4 h-6 w-6 text-gray-400" />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary-700 transition shadow-xl shadow-primary-600/20 flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <span>{loading ? (isBn ? 'অপেক্ষা করুন...' : 'Logging in...') : t('login')}</span>
            {!loading && <ArrowRight className="h-5 w-5" />}
          </button>
        </form>

        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-100"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-gray-400 font-medium uppercase tracking-widest">Or continue with</span>
          </div>
        </div>

        <button
          onClick={handleGoogleLogin}
          className="w-full bg-white border-2 border-gray-100 text-gray-700 py-4 rounded-2xl font-bold text-lg hover:bg-gray-50 transition flex items-center justify-center space-x-3"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="h-6 w-6" />
          <span>Google</span>
        </button>

        <p className="text-center mt-10 text-gray-500 font-medium">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-600 font-bold hover:underline">Register Now</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
