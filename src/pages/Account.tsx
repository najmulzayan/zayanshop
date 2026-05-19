import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { User, Package, MapPin, Heart, LogOut, ChevronRight, Settings as SettingsIcon, Camera, Save, Loader2, ShieldCheck, Truck, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../lib/firebase';
import { doc, updateDoc, collection, query, where, getDocs, orderBy, setDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import { Order } from '../data/mockData';

const Profile = () => {
  const { profile } = useAuth();
  return (
    <div className="space-y-8">
      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-black text-gray-900">Personal Information</h2>
          <Link to="/account/settings" className="text-primary-600 font-bold flex items-center space-x-2 hover:underline">
            <SettingsIcon className="h-5 w-5" />
            <span>Edit Profile</span>
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-400 uppercase tracking-widest">Full Name</label>
            <p className="text-lg font-bold text-gray-900">{profile?.displayName || 'Not set'}</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-400 uppercase tracking-widest">Email Address</label>
            <p className="text-lg font-bold text-gray-900">{profile?.email}</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-400 uppercase tracking-widest">Phone Number</label>
            <p className="text-lg font-bold text-gray-900">{profile?.phoneNumber || 'Not set'}</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-400 uppercase tracking-widest">Member Since</label>
            <p className="text-lg font-bold text-gray-900">{profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const Settings = () => {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    displayName: profile?.displayName || '',
    photoURL: profile?.photoURL || '',
    phoneNumber: profile?.phoneNumber || ''
  });

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      // Update Firebase Auth Profile
      await updateProfile(user, {
        displayName: formData.displayName,
        photoURL: formData.photoURL
      });

      // Update Firestore Profile
      const docRef = doc(db, 'users', user.uid);
      await updateDoc(docRef, {
        displayName: formData.displayName,
        photoURL: formData.photoURL,
        phoneNumber: formData.phoneNumber,
        updatedAt: new Date().toISOString()
      });

      toast.success('Profile updated successfully');
    } catch (error) {
      console.error(error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
      <h2 className="text-2xl font-black text-gray-900 mb-8">Account Settings</h2>
      <form onSubmit={handleUpdateProfile} className="space-y-6">
        <div className="flex flex-col items-center mb-8">
          <div className="relative group">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-primary-50 shadow-xl">
              <img 
                src={formData.photoURL || `https://ui-avatars.com/api/?name=${formData.displayName}&background=random`} 
                alt="Preview" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              <Camera className="text-white h-8 w-8" />
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-500 font-medium">Click to change profile picture (URL)</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Full Name</label>
            <input
              type="text"
              value={formData.displayName}
              onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-bold"
              placeholder="Your Name"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Photo URL</label>
            <input
              type="text"
              value={formData.photoURL}
              onChange={(e) => setFormData({ ...formData, photoURL: e.target.value })}
              className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-bold"
              placeholder="https://example.com/photo.jpg"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Phone Number</label>
            <input
              type="text"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-bold"
              placeholder="+880 1XXX XXXXXX"
            />
          </div>
        </div>

        <div className="pt-6">
          <button
            type="submit"
            disabled={loading}
            className="bg-primary-600 text-white px-12 py-4 rounded-2xl font-black flex items-center space-x-2 hover:bg-primary-700 transition shadow-xl shadow-primary-600/20 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
            <span>{loading ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      try {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const ordersData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Order[];
        setOrders(ordersData);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  const getStatusStep = (status: string) => {
    const steps = ['Pending', 'Processing', 'Shipped', 'With Delivery Man', 'Delivered'];
    const index = steps.indexOf(status);
    return index === -1 ? 0 : index;
  };

  if (loading) {
    return (
      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (selectedOrder) {
    const currentStep = getStatusStep(selectedOrder.status);
    const steps = [
      { label: 'Order Placed', icon: Package, status: 'Pending' },
      { label: 'Processing', icon: SettingsIcon, status: 'Processing' },
      { label: 'Shipped', icon: Truck, status: 'Shipped' },
      { label: 'Out for Delivery', icon: ShieldCheck, status: 'With Delivery Man' },
      { label: 'Delivered', icon: CheckCircle, status: 'Delivered' }
    ];

    return (
      <div className="space-y-8">
        <button 
          onClick={() => setSelectedOrder(null)}
          className="flex items-center space-x-2 text-gray-500 font-bold hover:text-gray-900 transition"
        >
          <ChevronRight className="h-5 w-5 rotate-180" />
          <span>Back to Orders</span>
        </button>

        <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-12">
          <div className="flex flex-col md:flex-row justify-between items-start gap-6">
            <div>
              <h2 className="text-3xl font-black text-gray-900">Order Tracking</h2>
              <p className="text-gray-500 font-medium mt-1">Order #{selectedOrder.id.substring(0, 8).toUpperCase()}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Estimated Delivery</p>
              <p className="text-xl font-black text-primary-600">3-5 Business Days</p>
            </div>
          </div>

          {/* Timeline */}
          <div className="relative pt-8 pb-12 px-4">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -translate-y-1/2 hidden md:block" />
            <div 
              className="absolute top-1/2 left-0 h-1 bg-primary-600 -translate-y-1/2 transition-all duration-1000 hidden md:block" 
              style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            />
            
            <div className="relative flex flex-col md:flex-row justify-between gap-12 md:gap-0">
              {steps.map((step, index) => {
                const isCompleted = index <= currentStep;
                const isActive = index === currentStep;
                return (
                  <div key={step.label} className="flex md:flex-col items-center gap-6 md:gap-4 relative z-10">
                    <div className={`
                      w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500
                      ${isCompleted ? 'bg-primary-600 text-white shadow-xl shadow-primary-600/30 scale-110' : 'bg-white text-gray-300 border-2 border-gray-100'}
                      ${isActive ? 'ring-4 ring-primary-100' : ''}
                    `}>
                      <step.icon className="h-8 w-8" />
                    </div>
                    <div className="text-left md:text-center">
                      <p className={`font-black text-sm uppercase tracking-widest ${isCompleted ? 'text-gray-900' : 'text-gray-300'}`}>{step.label}</p>
                      {isCompleted && (
                        <p className="text-[10px] text-primary-600 font-black uppercase tracking-tighter mt-1">Completed</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-10 border-t border-gray-50">
            <div className="space-y-6">
              <h3 className="text-lg font-black text-gray-900">Order Items</h3>
              <div className="space-y-4">
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-2xl">
                    <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover" />
                    <div className="flex-1">
                      <p className="font-bold text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-500">Qty: {item.quantity} • ৳{item.price}</p>
                    </div>
                    <p className="font-black text-gray-900">৳{item.price * item.quantity}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-6">
              <h3 className="text-lg font-black text-gray-900">Shipping Details</h3>
              <div className="bg-gray-50 p-6 rounded-3xl space-y-4">
                <div className="flex items-start space-x-3">
                  <MapPin className="h-5 w-5 text-primary-600 mt-1" />
                  <div>
                    <p className="font-bold text-gray-900">{selectedOrder.shippingAddress?.fullName}</p>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {selectedOrder.shippingAddress?.address}<br />
                      {selectedOrder.shippingAddress?.district}<br />
                      Phone: {selectedOrder.shippingAddress?.phone}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 pt-4 border-t border-gray-200">
                  <Truck className="h-5 w-5 text-primary-600" />
                  <div>
                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Shipping Method</p>
                    <p className="font-bold text-gray-900">Standard Delivery</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
      <h2 className="text-2xl font-black text-gray-900 mb-8">Order History</h2>
      {orders.length > 0 ? (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="border border-gray-50 rounded-3xl p-6 hover:bg-gray-50 transition group">
              <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <div className="flex items-center space-x-4">
                  <div className="bg-primary-50 p-3 rounded-2xl">
                    <Package className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Order ID</p>
                    <p className="font-black text-gray-900 tracking-tight">#{order.id.substring(0, 8).toUpperCase()}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Date</p>
                  <p className="font-bold text-gray-900">
                    {order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Status</p>
                  <span className={`text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest inline-flex items-center space-x-1 ${
                    order.status === 'Delivered' ? 'bg-green-50 text-green-600' :
                    order.status === 'Cancelled' ? 'bg-red-50 text-red-600' :
                    order.status === 'With Delivery Man' ? 'bg-purple-50 text-purple-600' :
                    order.status === 'With Reseller' ? 'bg-indigo-50 text-indigo-600' :
                    'bg-orange-50 text-orange-600'
                  }`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${
                      order.status === 'Delivered' ? 'bg-green-500' :
                      order.status === 'Cancelled' ? 'bg-red-500' :
                      'bg-orange-500'
                    }`} />
                    <span>{order.status.replace(/_/g, ' ')}</span>
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Total</p>
                  <p className="font-black text-primary-600 text-lg">৳{order.totalAmount}</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                <div className="flex -space-x-3 overflow-hidden">
                  {order.items.map((item, i) => (
                    <div key={i} className="inline-block h-12 w-12 rounded-2xl ring-4 ring-white overflow-hidden bg-gray-100 shadow-sm">
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl ring-4 ring-white bg-gray-50 text-xs font-black text-gray-400 shadow-sm">
                      +{order.items.length - 3}
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => setSelectedOrder(order)}
                  className="bg-gray-900 text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-primary-600 transition shadow-lg shadow-gray-900/10"
                >
                  Track Order
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8">
            <Package className="h-12 w-12 text-gray-300" />
          </div>
          <h3 className="text-xl font-black text-gray-900 mb-2">No orders yet</h3>
          <p className="text-gray-500 font-medium mb-8">Looks like you haven't made your first purchase.</p>
          <Link to="/shop" className="bg-primary-600 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary-600/20 hover:bg-primary-700 transition">
            Start Shopping
          </Link>
        </div>
      )}
    </div>
  );
};

const Account = () => {
  const { profile } = useAuth();
  const location = useLocation();

  const menuItems = [
    { path: '/account', icon: User, label: 'Profile' },
    { path: '/account/orders', icon: Package, label: 'Orders' },
    { path: '/account/addresses', icon: MapPin, label: 'Addresses' },
    { path: '/account/wishlist', icon: Heart, label: 'Wishlist' },
    { path: '/account/settings', icon: SettingsIcon, label: 'Settings' },
  ];

  const { isAdmin, user } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);

  const forceAdmin = async () => {
    if (!user) return;
    setIsUpdating(true);
    try {
      const docRef = doc(db, 'users', user.uid);
      await setDoc(docRef, { role: 'admin' }, { merge: true });
      toast.success('Admin role granted! Please refresh the page.');
      window.location.reload();
    } catch (error) {
      console.error('Error forcing admin:', error);
      toast.error('Failed to update role');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Debug Info for Admin */}
      {user?.email?.toLowerCase() === 'sorujj61@gmail.com' && (
        <div className="mb-8 p-6 bg-purple-50 border-2 border-purple-200 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-purple-900 font-black text-lg">Admin Debug Mode</h3>
            <p className="text-purple-700 text-sm font-medium">Logged in as: <span className="font-bold">{user.email}</span></p>
            <p className="text-purple-700 text-sm font-medium">Current Role: <span className="font-bold">{profile?.role || 'None'}</span></p>
          </div>
          <button 
            onClick={forceAdmin}
            disabled={isUpdating}
            className="bg-purple-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-purple-700 transition shadow-lg shadow-purple-600/20 disabled:opacity-50"
          >
            {isUpdating ? 'Updating...' : 'Force Admin Status'}
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Sidebar */}
        <aside className="lg:w-80 space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm text-center">
            <div className="w-24 h-24 rounded-full overflow-hidden mx-auto mb-6 border-4 border-primary-50 shadow-xl">
              <img src={profile?.photoURL || `https://ui-avatars.com/api/?name=${profile?.displayName}&background=random`} alt="Profile" className="w-full h-full object-cover" />
            </div>
            <h2 className="text-xl font-black text-gray-900 mb-1">{profile?.displayName}</h2>
            <p className="text-sm text-gray-500 font-medium">{profile?.email}</p>
          </div>

          <nav className="bg-white p-4 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-2">
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center justify-between p-4 rounded-2xl bg-primary-50 text-primary-700 font-black transition shadow-sm mb-4"
              >
                <div className="flex items-center space-x-4">
                  <ShieldCheck className="h-6 w-6" />
                  <span className="font-bold">Admin Panel</span>
                </div>
                <ChevronRight className="h-5 w-5" />
              </Link>
            )}
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center justify-between p-4 rounded-2xl transition-all group ${location.pathname === item.path ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <div className="flex items-center space-x-4">
                  <item.icon className="h-6 w-6" />
                  <span className="font-bold">{item.label}</span>
                </div>
                <ChevronRight className={`h-5 w-5 transition-transform group-hover:translate-x-1 ${location.pathname === item.path ? 'text-white' : 'text-gray-300'}`} />
              </Link>
            ))}
            <button
              onClick={() => auth.signOut()}
              className="flex items-center space-x-4 p-4 rounded-2xl text-red-500 hover:bg-red-50 transition-all w-full text-left"
            >
              <LogOut className="h-6 w-6" />
              <span className="font-bold">Logout</span>
            </button>
          </nav>
        </aside>

        {/* Content */}
        <main className="flex-1">
          <Routes>
            <Route index element={<Profile />} />
            <Route path="orders" element={<Orders />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<div className="bg-white p-20 rounded-[2.5rem] text-center text-gray-400 font-bold">Coming Soon</div>} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default Account;
