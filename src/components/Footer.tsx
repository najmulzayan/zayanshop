import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useTranslation } from 'react-i18next';

export const Footer = () => {
  const { settings } = useSettings();
  const { i18n } = useTranslation();
  const isBn = i18n.language === 'bn';

  return (
    <footer className="bg-gray-900 text-gray-300 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          {/* Left Side: Brand & Service */}
          <div className="max-w-md">
            <Link to="/" className="text-3xl font-black tracking-tighter text-primary-500 mb-4 block group">
              {isBn ? (
                <>
                  {settings?.shopNameBn?.split(' ')[0]}<span className="text-white">{settings?.shopNameBn?.split(' ').slice(1).join(' ')}</span>
                </>
              ) : (
                <>
                  {settings?.shopName?.split(' ')[0]}<span className="text-white">{settings?.shopName?.split(' ').slice(1).join(' ')}</span>
                </>
              )}
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed">
              {isBn ? 'বাংলাদেশের প্রিমিয়াম ই-কমার্স প্ল্যাটফর্ম। আমরা দ্রুত ডেলিভারি এবং নিরাপদ পেমেন্টের সাথে উচ্চমানের পণ্য সরবরাহ করি।' : 'Premium e-commerce platform in Bangladesh. We provide high-quality products with fast delivery and secure payments.'}
            </p>
          </div>

          {/* Right Side: Contact Info */}
          <div className="flex flex-col sm:flex-row gap-6 md:gap-12">
            <div className="flex items-center space-x-3">
              <div className="bg-gray-800 p-2.5 rounded-xl text-primary-500">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-white font-bold text-xs uppercase tracking-wider mb-0.5">{isBn ? 'কল করুন' : 'Call Us'}</p>
                <a href={`tel:${settings?.whatsapp}`} className="text-gray-400 text-sm hover:text-primary-500 transition">{settings?.whatsapp}</a>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="bg-gray-800 p-2.5 rounded-xl text-primary-500">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-white font-bold text-xs uppercase tracking-wider mb-0.5">{isBn ? 'ইমেইল' : 'Email'}</p>
                <a href={`mailto:${settings?.email}`} className="text-gray-400 text-sm hover:text-primary-500 transition">{settings?.email}</a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
          <p>© 2026 {isBn ? settings?.shopNameBn : settings?.shopName}. All rights reserved.</p>
          <div className="flex items-center space-x-4 mt-4 md:mt-0 opacity-50 hover:opacity-100 transition">
            <img src="https://picsum.photos/seed/bkash/40/24" alt="bKash" className="h-5 grayscale" />
            <img src="https://picsum.photos/seed/nagad/40/24" alt="Nagad" className="h-5 grayscale" />
            <img src="https://picsum.photos/seed/visa/40/24" alt="Visa" className="h-5 grayscale" />
          </div>
        </div>
      </div>
    </footer>
  );
};
