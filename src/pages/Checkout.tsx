import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { CreditCard, Truck, CheckCircle2, ArrowRight, MapPin, Phone, User, ShieldCheck } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';

const Checkout = () => {
  const { items, total, clearCart } = useCart();
  const { user, profile } = useAuth();
  const { t, i18n } = useTranslation();
  const isBn = i18n.language === 'bn';
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const [formData, setFormData] = useState({
    fullName: profile?.displayName || '',
    phone: profile?.phoneNumber || '',
    address: '',
    district: 'Dhaka',
    area: ''
  });

  const shippingCharge = formData.district === 'Dhaka' ? 60 : 120;
  const finalTotal = total + shippingCharge;

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    try {
      const orderData = {
        userId: user?.uid,
        items: items.map(i => ({
          productId: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          variant: i.variant || null
        })),
        totalAmount: finalTotal,
        shippingAddress: formData,
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
        orderStatus: 'pending',
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'orders'), orderData);
      setOrderSuccess(true);
      clearCart();
      toast.success(isBn ? 'অর্ডার সফল হয়েছে' : 'Order placed successfully');
    } catch (error) {
      console.error(error);
      toast.error(isBn ? 'অর্ডার করতে সমস্যা হয়েছে' : 'Failed to place order');
    } finally {
      setIsProcessing(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-12 rounded-[3rem] border border-gray-100 shadow-2xl shadow-gray-200/50 max-w-2xl mx-auto"
        >
          <div className="bg-green-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 className="h-12 w-12 text-green-500" />
          </div>
          <h1 className="text-4xl font-black text-gray-900 mb-4">
            {isBn ? 'অর্ডার সফল হয়েছে!' : 'Order Placed Successfully!'}
          </h1>
          <p className="text-gray-500 text-lg mb-10 leading-relaxed">
            {isBn ? 'আপনার অর্ডারের জন্য ধন্যবাদ। আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।' : 'Thank you for your purchase! Your order has been received and is being processed.'}
          </p>
          <div className="space-y-4">
            <button onClick={() => navigate('/account/orders')} className="w-full bg-primary-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-primary-700 transition shadow-xl shadow-primary-600/20">
              View My Orders
            </button>
            <button onClick={() => navigate('/')} className="w-full bg-gray-50 text-gray-600 py-5 rounded-2xl font-bold text-xl hover:bg-gray-100 transition">
              Back to Home
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-black text-gray-900 mb-10">{t('checkout')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Checkout Form */}
        <div className="lg:col-span-2 space-y-8">
          {/* Shipping Info */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
            <div className="flex items-center space-x-3 mb-8">
              <div className="bg-primary-50 p-2 rounded-xl"><Truck className="h-6 w-6 text-primary-600" /></div>
              <h2 className="text-2xl font-black text-gray-900">Shipping Information</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                  />
                  <User className="absolute left-4 top-4 h-6 w-6 text-gray-400" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Phone Number</label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                  />
                  <Phone className="absolute left-4 top-4 h-6 w-6 text-gray-400" />
                </div>
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Full Address</label>
                <div className="relative">
                  <textarea
                    rows={3}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                    placeholder="House, Road, Area..."
                  />
                  <MapPin className="absolute left-4 top-4 h-6 w-6 text-gray-400" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">District</label>
                <select
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full px-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-bold text-gray-700"
                >
                  <option value="Dhaka">Dhaka</option>
                  <option value="Chittagong">Chittagong</option>
                  <option value="Sylhet">Sylhet</option>
                  <option value="Rajshahi">Rajshahi</option>
                  <option value="Khulna">Khulna</option>
                  <option value="Barisal">Barisal</option>
                  <option value="Rangpur">Rangpur</option>
                  <option value="Mymensingh">Mymensingh</option>
                </select>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
            <div className="flex items-center space-x-3 mb-8">
              <div className="bg-primary-50 p-2 rounded-xl"><CreditCard className="h-6 w-6 text-primary-600" /></div>
              <h2 className="text-2xl font-black text-gray-900">Payment Method</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { id: 'cod', name: 'Cash on Delivery', icon: Truck, color: 'text-primary-600', bg: 'bg-primary-50' },
                { id: 'bkash', name: 'bKash', icon: CreditCard, color: 'text-pink-600', bg: 'bg-pink-50' },
                { id: 'nagad', name: 'Nagad', icon: CreditCard, color: 'text-orange-600', bg: 'bg-orange-50' }
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center space-y-4 ${paymentMethod === method.id ? 'border-primary-600 bg-primary-50' : 'border-gray-100 hover:border-gray-200'}`}
                >
                  <div className={`${method.bg} p-3 rounded-2xl`}>
                    <method.icon className={`h-8 w-8 ${method.color}`} />
                  </div>
                  <span className="font-bold text-gray-900">{method.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/50 sticky top-24">
            <h2 className="text-2xl font-black text-gray-900 mb-8">Order Summary</h2>
            
            <div className="space-y-4 mb-8 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {items.map((item) => (
                <div key={item.id} className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.quantity} x ৳{item.price}</p>
                  </div>
                  <p className="font-black text-gray-900">৳{item.price * item.quantity}</p>
                </div>
              ))}
            </div>

            <div className="space-y-4 mb-8 border-t border-gray-100 pt-6">
              <div className="flex justify-between text-gray-600 font-medium">
                <span>Subtotal</span>
                <span>৳{total}</span>
              </div>
              <div className="flex justify-between text-gray-600 font-medium">
                <span>Shipping Charge</span>
                <span>৳{shippingCharge}</span>
              </div>
              <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">Total</span>
                <span className="text-3xl font-black text-primary-600">৳{finalTotal}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={isProcessing || !formData.address || !formData.phone}
              className="w-full bg-primary-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-primary-700 transition shadow-xl shadow-primary-600/20 flex items-center justify-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <div className="h-6 w-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Place Order</span>
                  <ArrowRight className="h-6 w-6" />
                </>
              )}
            </button>

            <div className="mt-8 pt-8 border-t border-gray-100">
              <div className="flex items-center space-x-3 text-gray-400">
                <ShieldCheck className="h-5 w-5 text-green-500" />
                <span className="text-xs font-bold uppercase tracking-widest">100% Secure Checkout</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
