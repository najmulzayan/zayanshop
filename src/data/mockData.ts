export interface Product {
  id: string;
  name: string;
  nameBn: string;
  price: number;
  discountPrice?: number;
  images: string[];
  rating: number;
  category: string;
  brand: string;
  description: string;
  descriptionBn: string;
  stock: number;
  variants?: string[];
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail?: string;
  paymentMethod?: string;
  date: string;
  total: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'With Delivery Man' | 'With Reseller' | 'Delivered' | 'Cancelled';
  items: number;
}

export const INITIAL_PRODUCTS: Product[] = [
  { 
    id: '1', 
    name: 'Premium Wireless Headphones', 
    nameBn: 'প্রিমিয়াম ওয়্যারলেস হেডফোন', 
    price: 4500, 
    discountPrice: 3800, 
    images: ['https://picsum.photos/seed/headphones/800/800', 'https://picsum.photos/seed/headphones2/800/800'], 
    rating: 4.8, 
    category: 'Electronics', 
    brand: 'Sony', 
    description: 'Experience studio-quality sound with our premium wireless headphones. Features active noise cancellation, 40-hour battery life, and ultra-comfortable memory foam ear cushions.', 
    descriptionBn: 'আমাদের প্রিমিয়াম ওয়্যারলেস হেডফোনের সাথে স্টুডিও-মানের শব্দের অভিজ্ঞতা নিন। এতে রয়েছে অ্যাক্টিভ নয়েজ ক্যান্সেলেশন, ৪০ ঘণ্টার ব্যাটারি লাইফ এবং অত্যন্ত আরামদায়ক মেমরি ফোম ইয়ার কুশন।', 
    stock: 15, 
    variants: ['Black', 'Silver', 'Blue'] 
  },
  { 
    id: '2', 
    name: 'Smart Watch Series 7', 
    nameBn: 'স্মার্ট ওয়াচ সিরিজ ৭', 
    price: 12000, 
    discountPrice: 9500, 
    images: ['https://picsum.photos/seed/watch/800/800'], 
    rating: 4.9, 
    category: 'Gadgets', 
    brand: 'Apple', 
    description: 'The most advanced Apple Watch yet, featuring a larger display, faster charging, and powerful health innovations like an app and sensor to measure blood oxygen.', 
    descriptionBn: 'এখন পর্যন্ত সবচেয়ে উন্নত অ্যাপল ওয়াচ, যাতে রয়েছে বড় ডিসপ্লে, দ্রুত চার্জিং এবং রক্তে অক্সিজেনের মাত্রা পরিমাপের অ্যাপ ও সেন্সরের মতো শক্তিশালী স্বাস্থ্য উদ্ভাবন।', 
    stock: 8, 
    variants: ['41mm', '45mm'] 
  },
  {
    id: '3',
    name: 'Cotton Casual Shirt',
    nameBn: 'সুতি ক্যাজুয়াল শার্ট',
    price: 1500,
    images: ['https://picsum.photos/seed/shirt/800/800'],
    rating: 4.5,
    category: 'Fashion',
    brand: 'Zayan Fashion',
    description: 'High-quality cotton casual shirt for everyday wear. Breathable and comfortable fabric.',
    descriptionBn: 'প্রতিদিনের ব্যবহারের জন্য উচ্চমানের সুতি ক্যাজুয়াল শার্ট। আরামদায়ক এবং বাতাস চলাচলকারী ফ্যাব্রিক।',
    stock: 25,
    variants: ['S', 'M', 'L', 'XL']
  },
  {
    id: '4',
    name: 'Leather Wallet',
    nameBn: 'লেদার ওয়ালেট',
    price: 1200,
    discountPrice: 990,
    images: ['https://picsum.photos/seed/wallet/800/800'],
    rating: 4.7,
    category: 'Fashion',
    brand: 'Leather Craft',
    description: 'Genuine leather wallet with multiple card slots and a slim design.',
    descriptionBn: 'একাধিক কার্ড স্লট এবং স্লিম ডিজাইনসহ জেনুইন লেদার ওয়ালেট।',
    stock: 30
  },
  {
    id: '5',
    name: 'Noise Cancelling Earbuds',
    nameBn: 'নয়েজ ক্যানসেলিং ইয়ারবাডস',
    price: 3500,
    discountPrice: 2900,
    images: ['https://picsum.photos/seed/earbuds/800/800'],
    rating: 4.6,
    category: 'Electronics',
    brand: 'SoundCore',
    description: 'True wireless earbuds with active noise cancellation and long battery life.',
    descriptionBn: 'অ্যাক্টিভ নয়েজ ক্যান্সেলেশন এবং দীর্ঘ ব্যাটারি লাইফসহ ট্রু ওয়্যারলেস ইয়ারবাডস।',
    stock: 20
  },
  {
    id: '6',
    name: 'Fitness Tracker Band',
    nameBn: 'ফিটনেস ট্র্যাকার ব্যান্ড',
    price: 2500,
    images: ['https://picsum.photos/seed/band/800/800'],
    rating: 4.4,
    category: 'Gadgets',
    brand: 'FitBit',
    description: 'Track your steps, heart rate, and sleep with this sleek fitness band.',
    descriptionBn: 'এই স্লিক ফিটনেস ব্যান্ডের মাধ্যমে আপনার পদক্ষেপ, হার্ট রেট এবং ঘুম ট্র্যাক করুন।',
    stock: 40
  }
];

export const INITIAL_ORDERS: Order[] = [
  { id: '1001', customerName: 'Rahat Islam', date: '2026-04-01', total: 4500, status: 'Pending', items: 2 },
  { id: '1002', customerName: 'Sumaiya Akter', date: '2026-04-01', total: 12000, status: 'Processing', items: 1 },
  { id: '1003', customerName: 'Tanvir Ahmed', date: '2026-03-31', total: 1500, status: 'Shipped', items: 3 },
  { id: '1004', customerName: 'Nusrat Jahan', date: '2026-03-30', total: 3500, status: 'Delivered', items: 1 },
  { id: '1005', customerName: 'Arif Hossain', date: '2026-03-29', total: 2500, status: 'Cancelled', items: 2 },
];
