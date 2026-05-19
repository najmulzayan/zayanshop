import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { User, Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const { t, i18n } = useTranslation();
  const isBn = i18n.language === 'bn';
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error(isBn ? 'পাসওয়ার্ড মিলছে না' : 'Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error(isBn ? 'পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে' : 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      await updateProfile(userCredential.user, {
        displayName: formData.name
      });
      
      toast.success(isBn ? 'রেজিস্ট্রেশন সফল হয়েছে' : 'Registration successful');
      navigate('/');
    } catch (error: any) {
      console.error('Register Error:', error);
      let message = isBn ? 'রেজিস্ট্রেশন ব্যর্থ হয়েছে' : 'Registration failed';
      
      if (error.code === 'auth/email-already-in-use') {
        message = isBn ? 'এই ইমেইলটি ইতিমধ্যে ব্যবহার করা হয়েছে' : 'Email already in use';
      } else if (error.code === 'auth/invalid-email') {
        message = isBn ? 'অকার্যকর ইমেইল ঠিকানা' : 'Invalid email address';
      } else if (error.code === 'auth/weak-password') {
        message = isBn ? 'পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে' : 'Password must be at least 6 characters';
      } else if (error.code === 'auth/operation-not-allowed') {
        message = isBn ? 'ইমেইল/পাসওয়ার্ড লগইন এই মুহূর্তে বন্ধ আছে' : 'Email/Password login is currently disabled';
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

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-2xl shadow-gray-200 w-full max-w-md border border-gray-100"
      >
        <div className="text-center mb-10">
          <div className="bg-primary-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="h-8 w-8 text-primary-600" />
          </div>
          <h1 className="text-4xl font-black text-gray-900 mb-3">
            {isBn ? 'নতুন অ্যাকাউন্ট' : 'Create Account'}
          </h1>
          <p className="text-gray-500 font-medium">Join Zayan Shop today and start shopping!</p>
        </div>

        <form className="space-y-5" onSubmit={handleRegister}>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Full Name</label>
            <div className="relative">
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
              />
              <User className="absolute left-4 top-4 h-6 w-6 text-gray-400" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
              />
              <Lock className="absolute left-4 top-4 h-6 w-6 text-gray-400" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Confirm Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
              />
              <Lock className="absolute left-4 top-4 h-6 w-6 text-gray-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary-700 transition shadow-xl shadow-primary-600/20 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>{loading ? (isBn ? 'অপেক্ষা করুন...' : 'Creating Account...') : (isBn ? 'রেজিস্টার করুন' : 'Register Now')}</span>
            {!loading && <ArrowRight className="h-5 w-5" />}
          </button>
        </form>

        <p className="text-center mt-10 text-gray-500 font-medium">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 font-bold hover:underline">
            Login Now
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
