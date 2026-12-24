export type Role = 'admin' | 'manager' | 'customer';

export interface Store {
  _id: string;
  name: string;
  address?: string;
  description?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  photoURL?: string;
  role: Role;
  isActive: boolean;
  phone?: string;
  address?: string;
  store?: string | Store;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  icon: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  image: string;
  category: string;
  store: string | Store;
  storeName: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  finalPrice: number;
  discountPercent: number;
  stock: number;
  /** Averaged from the reviews collection; 0 until the first review lands. */
  rating?: number;
  ratingCount?: number;
  createdAt: string;
}

export interface Review {
  _id: string;
  rating: number;
  comment: string;
  productName?: string;
  customerName: string;
  createdAt: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Cancelled'
  | 'Ready for Delivery'
  | 'Out for Delivery'
  | 'Delivered';

export type PaymentStatus = 'Paid' | 'Unpaid' | 'Failed' | 'Refunded';

export interface OrderItem {
  product: string;
  name: string;
  image: string;
  unit: string;
  price: number;
  originalPrice: number;
  quantity: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customer: string | { _id: string; name: string; email: string };
  storeName: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  delivery: { name: string; phone: string; address: string };
  paymentMethod: 'COD' | 'SSLCommerz';
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  transactionId: string;
  paidAt?: string;
  createdAt: string;
}

export interface Paginated<T> {
  products: T[];
  total: number;
  page: number;
  pages: number;
}

export interface CartItem {
  productId: string;
  name: string;
  image: string;
  unit: string;
  price: number; // effective unit price
  originalPrice: number;
  quantity: number;
  stock: number;
  storeId: string;
  storeName: string;
}

export interface StatusCount {
  status: OrderStatus;
  count: number;
}
export interface DailyPoint {
  date: string;
  revenue: number;
  orders: number;
}