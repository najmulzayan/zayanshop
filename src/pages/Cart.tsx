import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Truck, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';

const Cart = () => {
  const { items, removeFromCart, updateQuantity, total } = useCart();
  const { t, i18n } = useTranslation();
  const isBn = i18n.language === 'bn';
  const navigate = useNavigate();

  const shippingCharge = total > 5000 ? 0 : 60;

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-12 rounded-[2.5rem] border border-gray-100 shadow-sm max-w-2xl mx-auto"
        >
          <div className="bg-primary-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8">
            <ShoppingBag className="h-12 w-12 text-primary-600" />
          </div>
          <h1 className="text-4xl font-black text-gray-900 mb-4">
            {isBn ? 'আপনার কার্ট খালি' : 'Your cart is empty'}
          </h1>
          <p className="text-gray-500 text-lg mb-10 leading-relaxed">
            {isBn ? 'মনে হচ্ছে আপনি এখনো কিছু যোগ করেননি। আমাদের সেরা পণ্যগুলো দেখতে শপ পেজে যান।' : "Looks like you haven't added anything yet. Explore our latest products and find something you love!"}
          </p>
          <Link to="/shop" className="inline-flex items-center space-x-3 bg-primary-600 text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-primary-700 transition shadow-xl shadow-primary-600/20">
            <span>{isBn ? 'শপিং শুরু করুন' : 'Start Shopping'}</span>
            <ArrowRight className="h-5 w-5" />
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-black text-gray-900 mb-10">{t('cart')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4 md:space-y-6">
          {items.map((item) => (
            <motion.div
              layout
              key={item.id}
              className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl border border-gray-100 shadow-sm flex flex-row items-center gap-4 md:gap-6"
            >
              <div className="w-16 h-16 md:w-24 md:h-24 rounded-xl overflow-hidden shrink-0">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              </div>
              
              <div className="flex-1">
                <h3 className="text-sm md:text-lg font-bold text-gray-900 mb-0.5 md:mb-1 line-clamp-1">{item.name}</h3>
                <p className="text-primary-600 font-black text-base md:text-xl mb-2 md:mb-4">৳{item.price}</p>
                
                <div className="flex items-center space-x-3 md:space-x-4">
                  <div className="flex items-center bg-gray-50 rounded-lg border border-gray-100 p-0.5 md:p-1">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-1.5 md:p-2 hover:bg-white rounded-md transition text-gray-500"
                    >
                      <Minus className="h-3 w-3 md:h-4 md:w-4" />
                    </button>
                    <span className="w-8 md:w-10 text-center font-bold text-gray-900 text-sm md:text-base">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-1.5 md:p-2 hover:bg-white rounded-md transition text-gray-500"
                    >
                      <Plus className="h-3 w-3 md:h-4 md:w-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition"
                  >
                    <Trash2 className="h-4 w-4 md:h-5 md:w-5" />
                  </button>
                </div>
              </div>

              <div className="text-right hidden sm:block">
                <p className="text-xs text-gray-400 font-medium mb-0.5">Subtotal</p>
                <p className="text-lg md:text-xl font-black text-gray-900">৳{item.price * item.quantity}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="space-y-6 md:space-y-8">
          <div className="bg-white p-6 md:p-8 rounded-3xl md:rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/50 sticky top-24">
            <h2 className="text-xl md:text-2xl font-black text-gray-900 mb-6 md:mb-8">Order Summary</h2>
            
            <div className="space-y-3 md:space-y-4 mb-6 md:mb-8">
              <div className="flex justify-between text-gray-600 font-medium text-sm md:text-base">
                <span>Subtotal</span>
                <span>৳{total}</span>
              </div>
              <div className="flex justify-between text-gray-600 font-medium text-sm md:text-base">
                <span>Shipping Charge</span>
                <span>{shippingCharge === 0 ? 'Free' : `৳${shippingCharge}`}</span>
              </div>
              <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
                <span className="text-base md:text-lg font-bold text-gray-900">Total</span>
                <span className="text-2xl md:text-3xl font-black text-primary-600">৳{total + shippingCharge}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-primary-50 p-3 md:p-4 rounded-xl flex items-center space-x-3 text-primary-700 text-xs md:text-sm font-medium">
                <Truck className="h-4 w-4 md:h-5 md:w-5" />
                <span>{total > 5000 ? 'Free delivery applied!' : `Add ৳${5000 - total} more for free delivery`}</span>
              </div>
              
              <button
                onClick={() => navigate('/checkout')}
                className="w-full bg-primary-600 text-white py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-lg md:text-xl hover:bg-primary-700 transition shadow-xl shadow-primary-600/20 flex items-center justify-center space-x-3"
              >
                <span>{t('checkout')}</span>
                <ArrowRight className="h-5 w-5 md:h-6 md:w-6" />
              </button>
            </div>

            <div className="mt-8 pt-8 border-t border-gray-100 grid grid-cols-1 gap-4">
              <div className="flex flex-col items-center text-center">
                <ShieldCheck className="h-6 w-6 text-green-500 mb-2" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Secure Payment</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
