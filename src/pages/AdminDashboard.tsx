import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Image as ImageIcon, 
  Settings, 
  Plus, 
  Search, 
  Filter,
  TrendingUp,
  DollarSign,
  ShoppingBag,
  ArrowUpRight,
  ChevronRight,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  Truck,
  PackageCheck,
  Save,
  X,
  ArrowLeft,
  Mail,
  Calendar,
  Shield,
  Menu,
  Bike,
  Store,
  Layout,
  FileText,
  Bell,
  ExternalLink,
  Printer,
  Download,
  Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { INITIAL_PRODUCTS, INITIAL_ORDERS, Product, Order } from '../data/mockData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, getDocs, query, orderBy, doc, updateDoc, deleteDoc, addDoc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import toast from 'react-hot-toast';

const data = [
  { name: 'Mon', sales: 4000 },
  { name: 'Tue', sales: 3000 },
  { name: 'Wed', sales: 2000 },
  { name: 'Thu', sales: 2780 },
  { name: 'Fri', sales: 1890 },
  { name: 'Sat', sales: 2390 },
  { name: 'Sun', sales: 3490 },
];

const StatsCard = ({ title, value, icon: Icon, trend, color }: any) => (
  <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
    <div className="flex justify-between items-start mb-6">
      <div className={`${color} p-4 rounded-2xl`}>
        <Icon className="h-8 w-8 text-white" />
      </div>
      <div className="flex items-center space-x-1 text-green-500 font-black text-sm">
        <ArrowUpRight className="h-4 w-4" />
        <span>{trend}%</span>
      </div>
    </div>
    <h3 className="text-gray-500 font-bold text-sm uppercase tracking-widest mb-2">{title}</h3>
    <p className="text-4xl font-black text-gray-900">{value}</p>
  </div>
);

const DashboardHome = ({ orders }: { orders: Order[] }) => (
  <div className="space-y-10">
    {/* Quick Actions */}
    <div className="bg-primary-600 p-10 rounded-[3rem] shadow-2xl shadow-primary-600/20 text-white flex flex-col md:flex-row items-center justify-between gap-8">
      <div>
        <h2 className="text-3xl font-black mb-2">Quick Actions</h2>
        <p className="text-primary-100 font-medium">What would you like to do right now?</p>
      </div>
      <div className="flex flex-wrap gap-4">
        <Link to="/admin/products/new" className="bg-white text-primary-600 px-8 py-4 rounded-2xl font-black flex items-center space-x-2 hover:bg-gray-100 transition shadow-lg">
          <Plus className="h-5 w-5" />
          <span>Add New Product</span>
        </Link>
        <Link to="/admin/orders" className="bg-primary-500 text-white px-8 py-4 rounded-2xl font-black flex items-center space-x-2 hover:bg-primary-400 transition border border-primary-400">
          <ShoppingCart className="h-5 w-5" />
          <span>Manage Orders</span>
        </Link>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
      <StatsCard title="Total Sales" value="৳124,500" icon={DollarSign} trend="12" color="bg-primary-600" />
      <StatsCard title="Total Orders" value={orders.length} icon={ShoppingCart} trend="8" color="bg-primary-600" />
      <StatsCard title="Total Customers" value="850" icon={Users} trend="15" color="bg-purple-600" />
      <StatsCard title="Products" value="45" icon={Package} trend="2" color="bg-orange-600" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm">
        <h3 className="text-2xl font-black text-gray-900 mb-10">Sales Overview</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ea580c" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#ea580c" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Area type="monotone" dataKey="sales" stroke="#ea580c" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm">
        <h3 className="text-2xl font-black text-gray-900 mb-10">Recent Orders</h3>
        <div className="space-y-6">
          {orders.slice(0, 5).map((order) => (
            <div key={order.id} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition group">
              <div className="flex items-center space-x-4">
                <div className="bg-gray-100 p-3 rounded-xl group-hover:bg-white transition">
                  <ShoppingBag className="h-6 w-6 text-gray-500" />
                </div>
                <div>
                  <p className="font-bold text-gray-900">Order #{order.id}</p>
                  <p className="text-xs text-gray-400 font-medium">{order.date} • ৳{order.total}</p>
                </div>
              </div>
              <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                order.status === 'Delivered' ? 'bg-green-50 text-green-600' :
                order.status === 'Pending' ? 'bg-yellow-50 text-yellow-600' :
                order.status === 'Cancelled' ? 'bg-red-50 text-red-600' :
                'bg-blue-50 text-blue-600'
              }`}>
                {order.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const AdminProducts = ({ products, onDelete }: { products: Product[], onDelete: (id: string) => void }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredProducts = products.filter(p => 
    (p.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.nameBn || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.brand || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.category || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h3 className="text-xl font-black text-gray-900">Product List</h3>
          <p className="text-sm text-gray-500 font-medium">Manage your {products.length} products here.</p>
        </div>
        <div className="flex space-x-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <input 
              type="text" 
              placeholder="Search products..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 transition-all font-bold" 
            />
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
          </div>
          <Link 
            to="/admin/products/new" 
            className="hidden md:flex bg-primary-600 text-white px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-primary-700 transition space-x-2 items-center"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </Link>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50/50">
              <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Product</th>
              <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Category</th>
              <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Price</th>
              <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Stock</th>
              <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredProducts.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50/50 transition group">
                <td className="px-8 py-4">
                  <div className="flex items-center space-x-4">
                    <div className="h-16 w-16 rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">
                      <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div>
                      <p className="font-black text-gray-900 group-hover:text-primary-600 transition-colors">{product.name}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{product.brand}</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-4">
                  <span className="bg-gray-100 text-gray-600 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest">{product.category}</span>
                </td>
                <td className="px-8 py-4">
                  <div className="flex flex-col">
                    <span className="font-black text-gray-900 leading-none">৳{product.discountPrice || product.price}</span>
                    {product.discountPrice && (
                      <span className="text-[10px] text-gray-400 line-through font-bold">৳{product.price}</span>
                    )}
                  </div>
                </td>
                <td className="px-8 py-4">
                  <div className="flex items-center space-x-2">
                    <div className={`h-1.5 w-1.5 rounded-full ${product.stock < 10 ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`} />
                    <span className={`font-black text-sm ${product.stock < 10 ? 'text-red-600' : 'text-gray-900'}`}>{product.stock}</span>
                  </div>
                </td>
                <td className="px-8 py-4 text-right">
                  <div className="flex justify-end space-x-2">
                    <Link 
                      to={`/admin/products/edit/${product.id}`} 
                      className="p-3 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition shadow-sm bg-white border border-gray-100"
                      title="Edit Product"
                    >
                      <Edit className="h-5 w-5" />
                    </Link>
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onDelete(product.id);
                      }} 
                      className="p-3 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition shadow-sm bg-white border border-gray-100"
                      title="Delete Product"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={5} className="px-8 py-20 text-center text-gray-400 font-bold">
                  No products found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminOrders = ({ orders, onUpdateStatus }: { orders: Order[], onUpdateStatus: (id: string, status: Order['status']) => void }) => {
  const [filter, setFilter] = useState<string>('All');
  const filteredOrders = filter === 'All' ? orders : orders.filter(o => o.status === filter);

  const statuses: Order['status'][] = [
    'Pending', 'Processing', 'Shipped', 'With Delivery Man', 'With Reseller', 'Delivered', 'Cancelled'
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-2xl font-black text-gray-900">Order Management</h3>
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
          {['All', ...statuses].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition whitespace-nowrap ${
                filter === s ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20' : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest">Order Details</th>
                <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest">Customer</th>
                <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest">Amount</th>
                <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50/50 transition group">
                  <td className="px-8 py-6">
                    <div>
                      <p className="font-black text-gray-900">#{order.id.substring(0, 8).toUpperCase()}</p>
                      <p className="text-xs text-gray-400 font-medium mt-1 flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        {order.date}
                      </p>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div>
                      <p className="font-bold text-gray-900">{order.customerName}</p>
                      <p className="text-xs text-gray-400 font-medium mt-1 flex items-center">
                        <Mail className="h-3 w-3 mr-1" />
                        {order.customerEmail || 'No email'}
                      </p>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="font-black text-primary-600">৳{order.total}</p>
                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">{order.paymentMethod}</p>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest inline-flex items-center space-x-1 ${
                      order.status === 'Delivered' ? 'bg-green-50 text-green-600' :
                      order.status === 'Pending' ? 'bg-yellow-50 text-yellow-600' :
                      order.status === 'Cancelled' ? 'bg-red-50 text-red-600' :
                      order.status === 'With Delivery Man' ? 'bg-purple-50 text-purple-600' :
                      order.status === 'With Reseller' ? 'bg-indigo-50 text-indigo-600' :
                      'bg-blue-50 text-blue-600'
                    }`}>
                      {order.status === 'Pending' && <Clock className="h-3 w-3" />}
                      {order.status === 'Shipped' && <Truck className="h-3 w-3" />}
                      {order.status === 'Delivered' && <CheckCircle className="h-3 w-3" />}
                      <span>{order.status}</span>
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="relative group/menu">
                        <button className="p-2 bg-gray-50 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition">
                          <Edit className="h-5 w-5" />
                        </button>
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 hidden group-hover/menu:block">
                          {statuses.map((s) => (
                            <button
                              key={s}
                              onClick={() => onUpdateStatus(order.id, s)}
                              className="w-full text-left px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-50 hover:text-primary-600 transition flex items-center space-x-2"
                            >
                              <div className={`w-2 h-2 rounded-full ${
                                s === 'Delivered' ? 'bg-green-500' :
                                s === 'Pending' ? 'bg-yellow-500' :
                                s === 'Cancelled' ? 'bg-red-500' :
                                'bg-blue-500'
                              }`} />
                              <span>{s}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                      <Link to={`/admin/orders/invoice/${order.id}`} className="p-2 bg-gray-50 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition">
                        <FileText className="h-5 w-5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const AdminCustomers = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCustomers = async () => {
    try {
      const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const customerData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCustomers(customerData);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'users');
      toast.error("Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      setCustomers(customers.map(c => c.id === userId ? { ...c, role: newRole } : c));
      toast.success(`User role updated to ${newRole}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${userId}`);
      toast.error("Failed to update user role");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-8 border-b border-gray-50 flex justify-between items-center">
        <h3 className="text-xl font-black text-gray-900">Registered Customers</h3>
        <div className="bg-primary-50 text-primary-600 px-4 py-2 rounded-xl font-bold text-sm">
          Total: {customers.length}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50/50">
              <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Customer</th>
              <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Email</th>
              <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Joined</th>
              <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Role</th>
              <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {customers.map((customer) => (
              <tr key={customer.id} className="hover:bg-gray-50/50 transition group">
                <td className="px-8 py-4">
                  <div className="flex items-center space-x-4">
                    <img 
                      src={customer.photoURL || `https://ui-avatars.com/api/?name=${customer.displayName}&background=random`} 
                      alt={customer.displayName} 
                      className="h-10 w-10 rounded-full object-cover border-2 border-gray-100" 
                    />
                    <div>
                      <p className="font-bold text-gray-900">{customer.displayName || 'Anonymous'}</p>
                      <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tighter">UID: {customer.id.substring(0, 8)}...</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-4">
                  <div className="flex items-center space-x-2 text-gray-600">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium">{customer.email}</span>
                  </div>
                </td>
                <td className="px-8 py-4">
                  <div className="flex items-center space-x-2 text-gray-500">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : 'N/A'}</span>
                  </div>
                </td>
                <td className="px-8 py-4">
                  <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest flex items-center w-fit space-x-1 ${
                    customer.role === 'admin' ? 'bg-purple-50 text-purple-600' : 'bg-green-50 text-green-600'
                  }`}>
                    {customer.role === 'admin' && <Shield className="h-3 w-3" />}
                    <span>{customer.role || 'customer'}</span>
                  </span>
                </td>
                <td className="px-8 py-4 text-right">
                  <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {customer.role !== 'admin' ? (
                      <button 
                        onClick={() => handleUpdateRole(customer.id, 'admin')}
                        className="text-xs font-black text-purple-600 hover:bg-purple-50 px-3 py-1 rounded-lg transition uppercase tracking-widest"
                      >
                        Make Admin
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleUpdateRole(customer.id, 'customer')}
                        className="text-xs font-black text-gray-400 hover:bg-gray-50 px-3 py-1 rounded-lg transition uppercase tracking-widest"
                      >
                        Remove Admin
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ProductForm = ({ onSave, initialData }: { onSave: (data: any) => void, initialData?: Product }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<Partial<Product>>(initialData || {
    name: '',
    nameBn: '',
    price: 0,
    discountPrice: 0,
    category: 'Electronics',
    brand: '',
    description: '',
    descriptionBn: '',
    stock: 0,
    images: ['', '', ''],
    variants: []
  });

  const [categories, setCategories] = useState<any[]>([]);
  const [variantInput, setVariantInput] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      const querySnapshot = await getDocs(collection(db, 'categories'));
      setCategories(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetchCategories();
  }, []);

  const handleImageChange = (index: number, value: string) => {
    const newImages = [...(formData.images || ['', '', ''])];
    newImages[index] = value;
    setFormData({ ...formData, images: newImages });
  };

  const handleAddVariant = () => {
    if (variantInput.trim()) {
      setFormData({
        ...formData,
        variants: [...(formData.variants || []), variantInput.trim()]
      });
      setVariantInput('');
    }
  };

  const handleRemoveVariant = (index: number) => {
    const newVariants = [...(formData.variants || [])];
    newVariants.splice(index, 1);
    setFormData({ ...formData, variants: newVariants });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const filteredImages = (formData.images || []).filter(img => img.trim() !== '');
    if (filteredImages.length === 0) {
      toast.error('Please provide at least one image link');
      return;
    }
    
    const finalData = { 
      ...formData, 
      images: filteredImages,
      price: Number(formData.price),
      discountPrice: formData.discountPrice ? Number(formData.discountPrice) : undefined,
      stock: Number(formData.stock),
      rating: formData.rating || 5.0
    };

    onSave(finalData);
    navigate('/admin/products');
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate('/admin/products')} className="p-4 bg-white hover:bg-gray-50 rounded-2xl transition shadow-sm border border-gray-100 text-gray-500">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div>
            <h3 className="text-3xl font-black text-gray-900">{initialData ? 'Edit Product' : 'Create New Product'}</h3>
            <p className="text-gray-500 font-medium">Fill in the details to manage your inventory.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Basic Info */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8">
              <h4 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <Package className="h-5 w-5 text-primary-600" />
                <span>Basic Information</span>
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Product Name (English)</label>
                  <input 
                    required
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. Sony WH-1000XM4"
                    className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl transition font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">প্রোডাক্টের নাম (বাংলা)</label>
                  <input 
                    required
                    type="text" 
                    value={formData.nameBn}
                    onChange={e => setFormData({...formData, nameBn: e.target.value})}
                    placeholder="উদা: সনি হেডফোন"
                    className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl transition font-bold" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Description (English)</label>
                <textarea 
                  rows={4}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl transition font-medium"
                  placeholder="Describe your product features..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">বর্ণনা (বাংলা)</label>
                <textarea 
                  rows={4}
                  value={formData.descriptionBn}
                  onChange={e => setFormData({...formData, descriptionBn: e.target.value})}
                  className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl transition font-medium"
                  placeholder="প্রোডাক্টের বৈশিষ্ট্যগুলো লিখুন..."
                />
              </div>
            </div>

            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8">
              <h4 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <ImageIcon className="h-5 w-5 text-primary-600" />
                <span>Product Image Links</span>
              </h4>
              <p className="text-sm text-gray-500 -mt-4">Paste image URLs from external sources (like ImgBB, PostImages, etc.)</p>
              
              <div className="space-y-6">
                {[0, 1, 2].map((index) => (
                  <div key={index} className="flex flex-col md:flex-row gap-4 items-start">
                    <div className="flex-1 w-full space-y-2">
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Image URL {index + 1} {index === 0 && <span className="text-red-500">*</span>}</label>
                      <input 
                        type="url" 
                        value={formData.images?.[index] || ''}
                        onChange={e => handleImageChange(index, e.target.value)}
                        placeholder="https://example.com/image.jpg"
                        className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl transition font-mono text-sm" 
                      />
                    </div>
                    {formData.images?.[index] && (
                      <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-gray-100 shadow-sm flex-shrink-0 bg-gray-50">
                        <img 
                          src={formData.images[index]} 
                          alt="Preview" 
                          className="w-full h-full object-cover"
                          onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/150?text=Invalid+URL')}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Pricing & Category */}
          <div className="space-y-8">
            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8">
              <h4 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <DollarSign className="h-5 w-5 text-primary-600" />
                <span>Pricing & Stock</span>
              </h4>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Regular Price (৳)</label>
                    <div className="relative">
                      <input 
                        required
                        type="number" 
                        value={formData.price}
                        onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                        className="w-full pl-12 pr-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl transition font-black text-xl" 
                      />
                      <span className="absolute left-5 top-4 text-gray-400 font-bold text-xl">৳</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Discount Price (৳) - Optional</label>
                    <div className="relative">
                      <input 
                        type="number" 
                        value={formData.discountPrice || ''}
                        onChange={e => setFormData({...formData, discountPrice: Number(e.target.value) || undefined})}
                        className="w-full pl-12 pr-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl transition font-black text-xl text-green-600" 
                      />
                      <span className="absolute left-5 top-4 text-gray-400 font-bold text-xl">৳</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Stock Quantity</label>
                  <input 
                    required
                    type="number" 
                    value={formData.stock}
                    onChange={e => setFormData({...formData, stock: Number(e.target.value)})}
                    className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl transition font-bold" 
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8">
              <h4 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <Plus className="h-5 w-5 text-primary-600" />
                <span>Variants (Colors/Sizes)</span>
              </h4>
              
              <div className="flex gap-3">
                <input 
                  type="text" 
                  value={variantInput}
                  onChange={(e) => setVariantInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddVariant())}
                  placeholder="Add a variant like 'Red' or 'Large'"
                  className="flex-1 px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl transition font-bold"
                />
                <button 
                  type="button"
                  onClick={handleAddVariant}
                  className="bg-gray-100 text-gray-900 px-6 rounded-2xl font-black hover:bg-gray-200 transition"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {formData.variants?.map((v, i) => (
                  <div key={i} className="bg-primary-50 text-primary-600 px-4 py-2 rounded-xl font-black flex items-center space-x-2 group">
                    <span>{v}</span>
                    <button type="button" onClick={() => handleRemoveVariant(i)} className="text-primary-300 hover:text-red-500">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {(!formData.variants || formData.variants.length === 0) && (
                  <p className="text-sm text-gray-400 font-medium italic">No variants added yet.</p>
                )}
              </div>
            </div>

            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8">
              <h4 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <Filter className="h-5 w-5 text-primary-600" />
                <span>Organization</span>
              </h4>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Category</label>
                  <select 
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl transition font-bold appearance-none"
                  >
                    {categories.length > 0 ? (
                      categories.map(cat => (
                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                      ))
                    ) : (
                      <>
                        <option>Electronics</option>
                        <option>Gadgets</option>
                        <option>Fashion</option>
                        <option>Groceries</option>
                        <option>Home</option>
                        <option>Beauty</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Brand Name</label>
                  <input 
                    type="text" 
                    value={formData.brand}
                    onChange={e => setFormData({...formData, brand: e.target.value})}
                    placeholder="e.g. Apple, Sony"
                    className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl transition font-bold" 
                  />
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button 
                type="submit"
                className="w-full bg-primary-600 text-white py-6 rounded-[2rem] font-black text-xl flex items-center justify-center space-x-3 hover:bg-primary-700 transition shadow-2xl shadow-primary-600/30 active:scale-95"
              >
                <Save className="h-6 w-6" />
                <span>{initialData ? 'Update Product' : 'Publish Product'}</span>
              </button>
              <button 
                type="button"
                onClick={() => navigate('/admin/products')}
                className="w-full mt-4 py-4 rounded-2xl font-bold text-gray-400 hover:text-gray-600 transition"
              >
                Discard Changes
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

const AdminBanners = () => {
  const [banners, setBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingBanner, setEditingBanner] = useState<any>(null);
  const [formData, setFormData] = useState({
    image: '',
    title: '',
    titleBn: '',
    subtitle: '',
    subtitleBn: '',
    link: '',
    order: 0,
    isActive: true
  });

  const fetchBanners = async () => {
    try {
      const q = query(collection(db, 'banners'), orderBy('order', 'asc'));
      const querySnapshot = await getDocs(q);
      setBanners(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'banners');
      toast.error("Failed to load banners");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBanner) {
        await updateDoc(doc(db, 'banners', editingBanner.id), formData);
        toast.success('Banner updated');
      } else {
        await addDoc(collection(db, 'banners'), formData);
        toast.success('Banner added');
      }
      setShowForm(false);
      setEditingBanner(null);
      setFormData({ image: '', title: '', titleBn: '', subtitle: '', subtitleBn: '', link: '', order: 0, isActive: true });
      fetchBanners();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, editingBanner ? `banners/${editingBanner.id}` : 'banners');
      toast.error("Failed to save banner");
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this banner?')) {
      try {
        await deleteDoc(doc(db, 'banners', id));
        setBanners(prev => prev.filter(b => b.id !== id));
        toast.success('Banner deleted');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `banners/${id}`);
        toast.error("Delete failed: " + (error instanceof Error ? error.message : "Unknown error"));
      }
    }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-black text-gray-900">Banner Management</h3>
        <button 
          onClick={() => { setShowForm(true); setEditingBanner(null); }}
          className="bg-primary-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center space-x-2 hover:bg-primary-700 transition"
        >
          <Plus className="h-5 w-5" />
          <span>Add Banner</span>
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl"
          >
            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Image URL</label>
                <input required type="url" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Title (English)</label>
                <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Title (Bengali)</label>
                <input type="text" value={formData.titleBn} onChange={e => setFormData({...formData, titleBn: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Subtitle (English)</label>
                <input type="text" value={formData.subtitle} onChange={e => setFormData({...formData, subtitle: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Subtitle (Bengali)</label>
                <input type="text" value={formData.subtitleBn} onChange={e => setFormData({...formData, subtitleBn: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Link URL</label>
                <input type="text" value={formData.link} onChange={e => setFormData({...formData, link: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Display Order</label>
                <input type="number" value={formData.order} onChange={e => setFormData({...formData, order: Number(e.target.value)})} className="w-full px-4 py-3 bg-gray-50 rounded-xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>
              <div className="flex items-center space-x-3 pt-8">
                <input type="checkbox" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} className="w-5 h-5 rounded text-primary-600 focus:ring-primary-500" />
                <label className="text-sm font-bold text-gray-700">Active Banner</label>
              </div>
              <div className="md:col-span-2 flex space-x-4 pt-4">
                <button type="submit" className="flex-1 bg-primary-600 text-white py-4 rounded-2xl font-black hover:bg-primary-700 transition">Save Banner</button>
                <button type="button" onClick={() => setShowForm(false)} className="px-8 py-4 text-gray-400 font-bold hover:text-gray-600 transition">Cancel</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {banners.map(banner => (
          <div key={banner.id} className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden group">
            <div className="aspect-[21/9] relative">
              <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
              <div className="absolute top-4 right-4 flex space-x-2 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                <button type="button" onClick={() => { setEditingBanner(banner); setFormData(banner); setShowForm(true); }} className="p-2 bg-white text-primary-600 rounded-xl shadow-lg hover:bg-primary-50 transition"><Edit className="h-4 w-4" /></button>
                <button type="button" onClick={() => handleDelete(banner.id)} className="p-2 bg-white text-red-600 rounded-xl shadow-lg hover:bg-red-50 transition"><Trash2 className="h-4 w-4" /></button>
              </div>
              {!banner.isActive && <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-black uppercase tracking-widest">Inactive</div>}
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-black text-gray-900">{banner.title || 'Untitled Banner'}</h4>
                <span className="bg-gray-100 text-gray-500 text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-widest">Order: {banner.order}</span>
              </div>
              <p className="text-sm text-gray-500 font-medium line-clamp-1">{banner.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AdminCategories = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    nameBn: '',
    image: '',
    slug: ''
  });

  const fetchCategories = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'categories'));
      setCategories(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'categories');
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await updateDoc(doc(db, 'categories', editingCategory.id), formData);
        toast.success('Category updated');
      } else {
        await addDoc(collection(db, 'categories'), formData);
        toast.success('Category added');
      }
      setShowForm(false);
      setEditingCategory(null);
      setFormData({ name: '', nameBn: '', image: '', slug: '' });
      fetchCategories();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, editingCategory ? `categories/${editingCategory.id}` : 'categories');
      toast.error("Failed to save category");
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this category?')) {
      try {
        await deleteDoc(doc(db, 'categories', id));
        setCategories(prev => prev.filter(c => c.id !== id));
        toast.success('Category deleted');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
        toast.error("Delete failed: " + (error instanceof Error ? error.message : "Unknown error"));
      }
    }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-black text-gray-900">Category Management</h3>
        <button 
          onClick={() => { setShowForm(true); setEditingCategory(null); }}
          className="bg-primary-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center space-x-2 hover:bg-primary-700 transition"
        >
          <Plus className="h-5 w-5" />
          <span>Add Category</span>
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl"
          >
            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Name (English)</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')})} className="w-full px-4 py-3 bg-gray-50 rounded-xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Name (Bengali)</label>
                <input type="text" value={formData.nameBn} onChange={e => setFormData({...formData, nameBn: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Image URL</label>
                <input type="url" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Slug</label>
                <input required type="text" value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>
              <div className="md:col-span-2 flex space-x-4 pt-4">
                <button type="submit" className="flex-1 bg-primary-600 text-white py-4 rounded-2xl font-black hover:bg-primary-700 transition">Save Category</button>
                <button type="button" onClick={() => setShowForm(false)} className="px-8 py-4 text-gray-400 font-bold hover:text-gray-600 transition">Cancel</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
        {categories.map(category => (
          <div key={category.id} className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm text-center group relative">
            <div className="w-16 h-16 mx-auto mb-3 bg-gray-50 rounded-2xl flex items-center justify-center overflow-hidden">
              {category.image ? <img src={category.image} alt={category.name} className="w-full h-full object-cover" /> : <Package className="h-8 w-8 text-gray-300" />}
            </div>
            <h4 className="font-bold text-gray-900 text-sm">{category.name}</h4>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{category.nameBn}</p>
            
            <div className="absolute top-2 right-2 flex flex-col space-y-1 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
              <button type="button" onClick={() => { setEditingCategory(category); setFormData(category); setShowForm(true); }} className="p-1.5 bg-white text-primary-600 rounded-lg shadow-md hover:bg-primary-50 transition"><Edit className="h-3 w-3" /></button>
              <button type="button" onClick={() => handleDelete(category.id)} className="p-1.5 bg-white text-red-600 rounded-lg shadow-md hover:bg-red-50 transition"><Trash2 className="h-3 w-3" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AdminSettings = () => {
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    shopName: 'Zayan Shop',
    shopNameBn: 'জায়ান শপ',
    logo: '',
    whatsapp: '+8801617493898',
    email: 'contact@zayanshop.com',
    address: 'Dhaka, Bangladesh',
    facebook: '',
    announcement: '',
    announcementBn: '',
    showAnnouncement: false,
    maintenanceMode: false,
    footerText: '',
    footerTextBn: '',
    primaryColor: '#ea580c'
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'global');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setFormData(prev => ({ ...prev, ...docSnap.data() }));
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'settings/global');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'global'), formData);
      toast.success('Settings saved successfully');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/global');
      toast.error("Failed to save settings");
    }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div className="max-w-5xl space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-3xl font-black text-gray-900">Global Settings</h3>
          <p className="text-gray-500 font-medium">Control your shop's core identity and features.</p>
        </div>
        <div className="flex items-center space-x-3 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm">
          <div className={`w-3 h-3 rounded-full animate-pulse ${formData.maintenanceMode ? 'bg-red-500' : 'bg-green-500'}`} />
          <span className="text-xs font-black uppercase tracking-widest text-gray-500">
            {formData.maintenanceMode ? 'Maintenance Mode Active' : 'Shop is Live'}
          </span>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Identity */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8">
              <h4 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <Store className="h-5 w-5 text-primary-600" />
                <span>Shop Identity</span>
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Shop Name (EN)</label>
                  <input required type="text" value={formData.shopName} onChange={e => setFormData({...formData, shopName: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Shop Name (BN)</label>
                  <input type="text" value={formData.shopNameBn} onChange={e => setFormData({...formData, shopNameBn: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Logo URL</label>
                  <input type="url" value={formData.logo} onChange={e => setFormData({...formData, logo: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
                </div>
              </div>
            </div>

            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8">
              <h4 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <Bell className="h-5 w-5 text-primary-600" />
                <span>Announcement Bar</span>
              </h4>
              
              <div className="flex items-center space-x-3 mb-4">
                <input type="checkbox" checked={formData.showAnnouncement} onChange={e => setFormData({...formData, showAnnouncement: e.target.checked})} className="w-6 h-6 rounded-lg text-primary-600 focus:ring-primary-500" />
                <label className="text-sm font-bold text-gray-700">Enable Announcement Bar</label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Message (EN)</label>
                  <textarea rows={2} value={formData.announcement} onChange={e => setFormData({...formData, announcement: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition resize-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Message (BN)</label>
                  <textarea rows={2} value={formData.announcementBn} onChange={e => setFormData({...formData, announcementBn: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition resize-none" />
                </div>
              </div>
            </div>

            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8">
              <h4 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <Layout className="h-5 w-5 text-primary-600" />
                <span>Footer Content</span>
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Footer Text (EN)</label>
                  <textarea rows={2} value={formData.footerText} onChange={e => setFormData({...formData, footerText: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition resize-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Footer Text (BN)</label>
                  <textarea rows={2} value={formData.footerTextBn} onChange={e => setFormData({...formData, footerTextBn: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition resize-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Contact & Status */}
          <div className="space-y-8">
            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8">
              <h4 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <Mail className="h-5 w-5 text-primary-600" />
                <span>Contact Info</span>
              </h4>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">WhatsApp</label>
                  <input type="text" value={formData.whatsapp} onChange={e => setFormData({...formData, whatsapp: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Email</label>
                  <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Facebook</label>
                  <input type="url" value={formData.facebook} onChange={e => setFormData({...formData, facebook: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
                </div>
              </div>
            </div>

            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8">
              <h4 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <Settings className="h-5 w-5 text-primary-600" />
                <span>System Status</span>
              </h4>

              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-red-50 rounded-2xl border border-red-100">
                  <div>
                    <p className="font-black text-red-900 text-sm">Maintenance Mode</p>
                    <p className="text-[10px] text-red-600 font-bold uppercase tracking-widest">Disable public access</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setFormData({...formData, maintenanceMode: !formData.maintenanceMode})}
                    className={`w-12 h-6 rounded-full transition-colors relative ${formData.maintenanceMode ? 'bg-red-600' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${formData.maintenanceMode ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Primary Brand Color</label>
                  <div className="flex items-center space-x-4">
                    <input type="color" value={formData.primaryColor} onChange={e => setFormData({...formData, primaryColor: e.target.value})} className="w-12 h-12 rounded-xl border-none p-0 cursor-pointer" />
                    <input type="text" value={formData.primaryColor} onChange={e => setFormData({...formData, primaryColor: e.target.value})} className="flex-1 px-4 py-3 bg-gray-50 rounded-xl font-mono text-sm border-2 border-transparent focus:border-primary-500" />
                  </div>
                </div>
              </div>
            </div>

            <button type="submit" className="w-full bg-primary-600 text-white py-6 rounded-[2rem] font-black text-xl hover:bg-primary-700 transition shadow-2xl shadow-primary-600/30 active:scale-95">
              Save Changes
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

const AdminPopup = () => {
  const [popups, setPopups] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    isActive: false,
    image: '',
    title: '',
    titleBn: '',
    subtitle: '',
    subtitleBn: '',
    price: '',
    productId: '',
    buttonText: 'Shop Now',
    buttonTextBn: 'এখনই কিনুন'
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [popupsSnap, productsSnap] = await Promise.all([
          getDocs(collection(db, 'popups')),
          getDocs(collection(db, 'products'))
        ]);
        
        const popupsData = popupsSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setPopups(popupsData);

        const productsData = productsSnap.docs.map(doc => ({
          id: doc.id,
          name: doc.data().name,
          nameBn: doc.data().nameBn
        }));
        setProducts(productsData);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'popups_data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (formData.isActive) {
        // Deactivate other popups
        const activePopups = popups.filter(p => p.isActive && p.id !== editingId);
        for (const p of activePopups) {
          await updateDoc(doc(db, 'popups', p.id), { isActive: false });
        }
      }

      if (editingId) {
        await updateDoc(doc(db, 'popups', editingId), formData);
        setPopups(popups.map(p => p.id === editingId ? { ...formData, id: editingId } : (formData.isActive ? { ...p, isActive: false } : p)));
        toast.success('Popup updated!');
      } else {
        const docRef = await addDoc(collection(db, 'popups'), {
          ...formData,
          createdAt: new Date().toISOString()
        });
        const newPopup = { ...formData, id: docRef.id };
        setPopups(formData.isActive ? [newPopup, ...popups.map(p => ({ ...p, isActive: false }))] : [newPopup, ...popups]);
        toast.success('Popup added!');
      }
      resetForm();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, editingId ? `popups/${editingId}` : 'popups');
      toast.error('Failed to save popup');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this popup?')) {
      try {
        await deleteDoc(doc(db, 'popups', id));
        setPopups(prev => prev.filter(p => p.id !== id));
        toast.success('Popup deleted successfully');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `popups/${id}`);
        toast.error("Delete failed: " + (error instanceof Error ? error.message : "Unknown error"));
      }
    }
  };

  const handleEdit = (popup: any) => {
    setFormData({
      isActive: popup.isActive,
      image: popup.image,
      title: popup.title,
      titleBn: popup.titleBn,
      subtitle: popup.subtitle,
      subtitleBn: popup.subtitleBn,
      price: popup.price || '',
      productId: popup.productId || '',
      buttonText: popup.buttonText,
      buttonTextBn: popup.buttonTextBn
    });
    setEditingId(popup.id);
  };

  const resetForm = () => {
    setFormData({
      isActive: false,
      image: '',
      title: '',
      titleBn: '',
      subtitle: '',
      subtitleBn: '',
      price: '',
      productId: '',
      buttonText: 'Shop Now',
      buttonTextBn: 'এখনই কিনুন'
    });
    setEditingId(null);
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-black text-gray-900">Website Popup Manager</h3>
          <p className="text-gray-500 font-medium">Add, edit, or delete promotional popups. Note: Popups only appear on the Home Page.</p>
          {!popups.some(p => p.isActive) && popups.length > 0 && (
            <p className="text-red-500 font-bold text-sm mt-2 animate-pulse">⚠️ No active popup selected. Nothing will show on the home page.</p>
          )}
        </div>
        <button 
          onClick={resetForm}
          className="bg-primary-50 text-primary-600 px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-primary-100 transition"
        >
          Add New Popup
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSave} className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xl font-black text-gray-900">{editingId ? 'Edit Popup' : 'Create New Popup'}</h4>
              <div className="flex items-center space-x-3">
                <input 
                  type="checkbox" 
                  id="popupActive"
                  checked={formData.isActive} 
                  onChange={e => setFormData({...formData, isActive: e.target.checked})} 
                  className="w-6 h-6 rounded-lg text-primary-600 focus:ring-primary-500 border-2 border-gray-200" 
                />
                <label htmlFor="popupActive" className="text-sm font-black text-gray-900 cursor-pointer">Set as Active</label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Popup Image URL</label>
                <input required type="url" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" placeholder="https://example.com/promo.jpg" />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Price (৳)</label>
                <input type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" placeholder="e.g. 500" />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Title (EN)</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Title (BN)</label>
                <input type="text" value={formData.titleBn} onChange={e => setFormData({...formData, titleBn: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Subtitle (EN)</label>
                <input type="text" value={formData.subtitle} onChange={e => setFormData({...formData, subtitle: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Subtitle (BN)</label>
                <input type="text" value={formData.subtitleBn} onChange={e => setFormData({...formData, subtitleBn: e.target.value})} className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Link to Product (Optional)</label>
                <select 
                  value={formData.productId} 
                  onChange={e => {
                    const selectedProduct = products.find(p => p.id === e.target.value);
                    setFormData({
                      ...formData, 
                      productId: e.target.value,
                      title: selectedProduct ? selectedProduct.name : formData.title,
                      titleBn: selectedProduct ? selectedProduct.nameBn : formData.titleBn,
                      image: selectedProduct ? (selectedProduct.images?.[0] || selectedProduct.image || formData.image) : formData.image,
                      price: selectedProduct ? (selectedProduct.discountPrice || selectedProduct.price || formData.price) : formData.price
                    });
                  }} 
                  className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition"
                >
                  <option value="">No Product Link</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.nameBn})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Button (EN)</label>
                  <input type="text" value={formData.buttonText} onChange={e => setFormData({...formData, buttonText: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Button (BN)</label>
                  <input type="text" value={formData.buttonTextBn} onChange={e => setFormData({...formData, buttonTextBn: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl font-bold border-2 border-transparent focus:border-primary-500 focus:bg-white transition" />
                </div>
              </div>
            </div>

            <div className="flex space-x-4 pt-4">
              <button 
                type="submit" 
                disabled={isSaving}
                className="flex-1 bg-primary-600 text-white py-5 rounded-2xl font-black text-lg hover:bg-primary-700 transition shadow-xl shadow-primary-600/20 disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : (editingId ? 'Update Popup' : 'Add Popup')}
              </button>
              {editingId && (
                <button 
                  type="button"
                  onClick={resetForm}
                  className="px-8 bg-gray-100 text-gray-600 py-5 rounded-2xl font-black text-lg hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden">
            <h4 className="text-xl font-black text-gray-900 mb-6">Existing Popups</h4>
            <div className="space-y-4">
              {popups.map((popup) => (
                <div key={popup.id} className={`p-6 rounded-3xl border-2 transition flex items-center justify-between ${popup.isActive ? 'border-primary-600 bg-primary-50/30' : 'border-gray-50 hover:border-gray-100'}`}>
                  <div className="flex items-center space-x-4">
                    <img src={popup.image} alt={popup.title} className="h-16 w-16 rounded-2xl object-cover" />
                    <div>
                      <div className="flex items-center space-x-2">
                        <h5 className="font-black text-gray-900">{popup.title}</h5>
                        {popup.isActive && <span className="bg-primary-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">Active</span>}
                      </div>
                      <p className="text-sm text-gray-500 font-medium">
                        ৳{popup.price} • {products.find(p => p.id === popup.productId)?.name || popup.productId || 'No link'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button onClick={() => handleEdit(popup)} className="p-3 text-gray-400 hover:text-primary-600 hover:bg-white rounded-xl transition">
                      <Edit className="h-5 w-5" />
                    </button>
                    <button type="button" onClick={() => handleDelete(popup.id)} className="p-3 text-gray-400 hover:text-red-600 hover:bg-white rounded-xl transition">
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
              {popups.length === 0 && (
                <div className="text-center py-10 text-gray-400 font-bold">No popups created yet</div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest ml-4">Live Preview</h4>
          <div className="bg-gray-100 p-8 rounded-[3rem] border-4 border-dashed border-gray-200 flex items-center justify-center min-h-[400px] relative overflow-hidden">
            <AnimatePresence>
              <motion.div 
                key={JSON.stringify(formData)}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden max-w-sm w-full relative z-10"
              >
                <div className="aspect-square bg-gray-50 relative">
                  {formData.image ? (
                    <img src={formData.image} alt="Promo" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <ImageIcon className="h-20 w-20" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm p-2 rounded-full">
                    <X className="h-4 w-4 text-gray-500" />
                  </div>
                </div>
                <div className="p-8 text-center space-y-4">
                  <h5 className="text-2xl font-black text-gray-900">{formData.title || 'Special Offer!'}</h5>
                  {formData.price && (
                    <p className="text-3xl font-black text-primary-600">৳{formData.price}</p>
                  )}
                  <p className="text-gray-500 font-medium">{formData.subtitle || 'Check out our latest product.'}</p>
                  <button className="w-full bg-primary-600 text-white py-4 rounded-xl font-black uppercase tracking-widest shadow-lg shadow-primary-600/20">
                    {formData.buttonText}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

const InvoiceView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [orderSnap, settingsSnap] = await Promise.all([
          getDoc(doc(db, 'orders', id!)),
          getDoc(doc(db, 'settings', 'global'))
        ]);

        if (orderSnap.exists()) {
          setOrder({ id: orderSnap.id, ...orderSnap.data() });
        }
        if (settingsSnap.exists()) {
          setSettings(settingsSnap.data());
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `orders/${id}`);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  if (!order) return <div className="text-center p-20 font-bold text-gray-500">Order not found</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8 no-print">
        <button onClick={() => navigate('/admin/orders')} className="flex items-center space-x-2 text-gray-500 font-bold hover:text-gray-900 transition">
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Orders</span>
        </button>
        <div className="flex space-x-4">
          <button onClick={handlePrint} className="bg-white text-gray-900 border border-gray-200 px-6 py-3 rounded-2xl font-bold flex items-center space-x-2 hover:bg-gray-50 transition shadow-sm">
            <Printer className="h-5 w-5" />
            <span>Print Invoice</span>
          </button>
          <button className="bg-primary-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center space-x-2 hover:bg-primary-700 transition shadow-lg shadow-primary-600/20">
            <Download className="h-5 w-5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-16 rounded-[3rem] border border-gray-100 shadow-2xl print:shadow-none print:border-none print:p-0" id="invoice">
        {/* Invoice Header */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-16">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              {settings?.logo ? (
                <img src={settings.logo} alt="Logo" className="h-12 w-auto" />
              ) : (
                <div className="bg-primary-600 p-3 rounded-2xl">
                  <ShoppingBag className="h-8 w-8 text-white" />
                </div>
              )}
              <h1 className="text-3xl font-black text-gray-900 tracking-tighter">{settings?.shopName || 'Zayan Shop'}</h1>
            </div>
            <div className="text-gray-500 font-medium space-y-1">
              <p>{settings?.address || 'Dhaka, Bangladesh'}</p>
              <p>{settings?.email || 'contact@zayanshop.com'}</p>
              <p>{settings?.whatsapp || '+880 1XXX XXXXXX'}</p>
            </div>
          </div>
          <div className="text-right space-y-2">
            <h2 className="text-5xl font-black text-gray-900 uppercase tracking-tighter opacity-10 mb-4">Invoice</h2>
            <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Invoice Number</p>
            <p className="text-xl font-black text-gray-900">#{order.id.substring(0, 8).toUpperCase()}</p>
            <p className="text-sm font-black text-gray-400 uppercase tracking-widest mt-4">Date Issued</p>
            <p className="text-lg font-bold text-gray-900">{order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 mb-16 pb-16 border-b border-gray-100">
          <div>
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Billed To</h3>
            <div className="space-y-1">
              <p className="text-xl font-black text-gray-900">{order.shippingAddress?.fullName || order.customerName}</p>
              <p className="text-gray-500 font-medium">{order.shippingAddress?.address}</p>
              <p className="text-gray-500 font-medium">{order.shippingAddress?.district}</p>
              <p className="text-gray-900 font-bold mt-2">{order.shippingAddress?.phone}</p>
            </div>
          </div>
          <div className="md:text-right">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Payment Details</h3>
            <div className="space-y-1">
              <p className="text-lg font-bold text-gray-900 uppercase">{order.paymentMethod}</p>
              <p className={`text-sm font-black uppercase tracking-widest ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-orange-600'}`}>
                Status: {order.paymentStatus}
              </p>
              <div className="mt-4 inline-block px-4 py-2 bg-gray-50 rounded-xl">
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Order Status</p>
                <p className="text-sm font-black text-primary-600 uppercase tracking-widest">{order.orderStatus?.replace(/_/g, ' ') || order.status}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Table */}
        <table className="w-full mb-16">
          <thead>
            <tr className="border-b-2 border-gray-900">
              <th className="py-4 text-left text-xs font-black text-gray-900 uppercase tracking-widest">Description</th>
              <th className="py-4 text-center text-xs font-black text-gray-900 uppercase tracking-widest">Qty</th>
              <th className="py-4 text-right text-xs font-black text-gray-900 uppercase tracking-widest">Price</th>
              <th className="py-4 text-right text-xs font-black text-gray-900 uppercase tracking-widest">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {order.items.map((item: any, i: number) => (
              <tr key={i}>
                <td className="py-6">
                  <p className="font-black text-gray-900">{item.name}</p>
                  {item.variant && <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Variant: {item.variant}</p>}
                </td>
                <td className="py-6 text-center font-bold text-gray-900">{item.quantity}</td>
                <td className="py-6 text-right font-bold text-gray-900">৳{item.price}</td>
                <td className="py-6 text-right font-black text-gray-900">৳{item.price * item.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-full md:w-80 space-y-4">
            <div className="flex justify-between text-gray-500 font-bold">
              <span>Subtotal</span>
              <span>৳{order.totalAmount - (order.shippingCost || 0)}</span>
            </div>
            <div className="flex justify-between text-gray-500 font-bold">
              <span>Shipping</span>
              <span>৳{order.shippingCost || 0}</span>
            </div>
            <div className="flex justify-between items-center pt-4 border-t-2 border-gray-900">
              <span className="text-xl font-black text-gray-900 uppercase tracking-tighter">Total Amount</span>
              <span className="text-3xl font-black text-primary-600 tracking-tighter">৳{order.totalAmount}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-32 pt-16 border-t border-gray-100 text-center">
          <p className="text-xl font-black text-gray-900 mb-2">Thank you for your business!</p>
          <p className="text-gray-400 font-medium">If you have any questions about this invoice, please contact us.</p>
          <div className="mt-8 flex justify-center space-x-8 opacity-20 grayscale">
            <ShoppingCart className="h-8 w-8" />
            <Package className="h-8 w-8" />
            <Truck className="h-8 w-8" />
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    // Real-time products
    const qProducts = collection(db, 'products');
    const unsubscribeProducts = onSnapshot(qProducts, (snapshot) => {
      const productList = snapshot.docs.map(doc => ({ 
        ...doc.data(), 
        id: doc.id 
      })) as Product[];
      setProducts(productList);
      setLoading(false);
    }, (error) => {
      console.error("Products snapshot error:", error);
      toast.error("Failed to sync products");
      setLoading(false);
    });

    // Real-time orders
    const qOrders = query(collection(db, 'orders'), orderBy('date', 'desc'));
    const unsubscribeOrders = onSnapshot(qOrders, (snapshot) => {
      const orderList = snapshot.docs.map(doc => ({ 
        ...doc.data(), 
        id: doc.id 
      })) as Order[];
      setOrders(orderList);
    }, (error) => {
      console.error("Orders snapshot error:", error);
    });

    return () => {
      unsubscribeProducts();
      unsubscribeOrders();
    };
  }, []);

  const handleDeleteProduct = async (id: string) => {
    if (!id) {
      toast.error("Invalid product ID");
      return;
    }

    if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      const toastId = toast.loading("Deleting product...");
      try {
        const productRef = doc(db, 'products', id);
        await deleteDoc(productRef);
        // State will be updated automatically by onSnapshot
        toast.success('Product deleted successfully', { id: toastId });
      } catch (error: any) {
        let errorMsg = "Delete failed. ";
        if (error.code === 'permission-denied') {
          errorMsg += "You don't have permission to delete this.";
        } else {
          errorMsg += error.message || "Unknown error";
        }
        toast.error(errorMsg, { id: toastId });
      }
    }
  };

  const handleSaveProduct = async (data: any) => {
    try {
      if (data.id) {
        const { id, ...rest } = data;
        await updateDoc(doc(db, 'products', id), rest);
        setProducts(prev => prev.map(p => p.id === id ? { ...rest, id } : p));
        toast.success('Product updated!');
      } else {
        const docRef = await addDoc(collection(db, 'products'), { ...data, createdAt: new Date().toISOString() });
        setProducts(prev => [{ ...data, id: docRef.id }, ...prev]);
        toast.success('Product added!');
      }
    } catch (error) {
      console.error("Save product error:", error);
      toast.error("Save failed");
    }
  };

  const handleUpdateOrderStatus = async (id: string, status: Order['status']) => {
    try {
      await updateDoc(doc(db, 'orders', id), { status });
      setOrders(orders.map(o => o.id === id ? { ...o, status } : o));
      toast.success(`Order marked as ${status}`);
    } catch (error) {
      toast.error("Update failed");
    }
  };

  const menuItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
    { path: '/admin/products', icon: Package, label: 'Products' },
    { path: '/admin/categories', icon: Filter, label: 'Categories' },
    { path: '/admin/content', icon: ImageIcon, label: 'Banners' },
    { path: '/admin/popup', icon: Bell, label: 'Popups' },
    { path: '/admin/customers', icon: Users, label: 'Customers' },
    { path: '/admin/settings', icon: Settings, label: 'Settings' },
  ];

  if (loading) return <div className="flex items-center justify-center h-screen bg-gray-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 bg-white border-r border-gray-100 flex-col sticky top-0 h-screen p-8">
        <div className="mb-10 flex items-center space-x-3">
          <div className="bg-primary-600 p-2.5 rounded-2xl shadow-lg shadow-primary-600/20"><Shield className="h-6 w-6 text-white" /></div>
          <h1 className="text-xl font-black text-gray-900 tracking-tighter">Control Center</h1>
        </div>
        <nav className="flex-1 space-y-2">
          {menuItems.map((item) => (
            <Link key={item.path} to={item.path} className={`flex items-center space-x-3 p-4 rounded-2xl font-bold transition-all ${location.pathname === item.path ? 'bg-primary-600 text-white shadow-xl shadow-primary-600/20' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="pt-8 border-t border-gray-100 mt-auto space-y-4">
          <button 
            onClick={() => window.location.reload()} 
            className="w-full flex items-center space-x-3 text-gray-400 font-bold hover:text-primary-600 transition p-2 rounded-xl hover:bg-gray-50"
          >
            <Clock className="h-5 w-5" />
            <span>Force Reload</span>
          </button>
          <Link to="/" className="flex items-center space-x-3 text-gray-400 font-bold hover:text-gray-900 transition p-2 rounded-xl hover:bg-gray-50">
            <ExternalLink className="h-5 w-5" />
            <span>Exit Shop</span>
          </Link>
          <div className="px-2 py-1 bg-gray-50 rounded-lg inline-block">
            <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Build v1.0.4 - Sync Active</span>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsSidebarOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden" />
            <motion.aside initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} className="fixed inset-y-0 left-0 w-80 bg-white z-[60] lg:hidden p-8 shadow-2xl">
              <button onClick={() => setIsSidebarOpen(false)} className="absolute top-8 right-8 text-gray-400 hover:text-gray-900"><X className="h-6 w-6" /></button>
              <div className="mb-10 flex items-center space-x-3"><div className="bg-primary-600 p-2.5 rounded-2xl shadow-lg shadow-primary-600/20"><Shield className="h-6 w-6 text-white" /></div><h1 className="text-xl font-black text-gray-900 tracking-tighter">Dashboard</h1></div>
              <nav className="space-y-2">
                {menuItems.map((item) => (
                  <Link key={item.path} to={item.path} onClick={() => setIsSidebarOpen(false)} className={`flex items-center space-x-3 p-4 rounded-2xl font-bold transition-all ${location.pathname === item.path ? 'bg-primary-600 text-white shadow-xl shadow-primary-600/20' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}><item.icon className="h-5 w-5" /><span>{item.label}</span></Link>
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col min-h-screen">
        <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-gray-100 p-5 lg:p-8 flex items-center justify-between z-40">
          <div className="flex items-center space-x-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-3 bg-gray-50 rounded-2xl text-gray-600"><Menu className="h-5 w-5" /></button>
            <h2 className="text-xl font-black text-gray-900 tracking-tight">{menuItems.find(i => i.path === location.pathname)?.label || 'Admin'}</h2>
          </div>
          <div className="flex items-center space-x-3">
             <Link to="/admin/products/new" className="bg-primary-600 text-white px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary-700 transition shadow-lg shadow-primary-600/20 hidden sm:flex items-center space-x-2"><Plus className="h-4 w-4" /><span>Add Product</span></Link>
             <div className="h-10 w-10 md:h-12 md:w-12 rounded-2xl bg-gray-100 border border-gray-100 overflow-hidden"><img src="https://ui-avatars.com/api/?name=Admin&background=random" className="w-full h-full object-cover" alt="Admin" /></div>
          </div>
        </header>

        <div className="p-6 lg:p-10 max-w-[1400px] mx-auto w-full">
          <Routes>
            <Route index element={<DashboardHome orders={orders} />} />
            <Route path="products" element={<AdminProducts products={products} onDelete={handleDeleteProduct} />} />
            <Route path="products/new" element={<ProductForm onSave={handleSaveProduct} />} />
            <Route path="products/edit/:id" element={<EditProductWrapper products={products} onSave={handleSaveProduct} />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="orders" element={<AdminOrders orders={orders} onUpdateStatus={handleUpdateOrderStatus} />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="content" element={<AdminBanners />} />
            <Route path="popup" element={<AdminPopup />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="orders/invoice/:id" element={<InvoiceView />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

const EditProductWrapper = ({ products, onSave }: { products: Product[], onSave: (data: any) => void }) => {
  const { id } = useParams();
  const product = products.find(p => p.id === id);
  if (!product) return <div>Product not found</div>;
  return <ProductForm onSave={onSave} initialData={product} />;
};

export default AdminDashboard;
