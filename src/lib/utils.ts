import type { CartItem, OrderStatus, PaymentStatus, Product } from '../types';

export const DELIVERY_CHARGE = 60;
export const FREE_DELIVERY_ABOVE = 1500;
export const LOW_STOCK = 10;

export const money = (n: number) => `৳${(Math.round(n * 100) / 100).toLocaleString('en-US')}`;

export const fmtDate = (d?: string) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export const PLACEHOLDER_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='480'><rect width='100%' height='100%' fill='#ecfdf3'/><text x='50%' y='50%' font-size='96' text-anchor='middle' dominant-baseline='middle'>🛒</text></svg>`
  );

export function totalsOf(items: CartItem[]) {
  const subtotal = items.reduce((s, i) => s + i.originalPrice * i.quantity, 0);
  const payable = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryCharge = items.length === 0 || payable >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_CHARGE;
  return {
    subtotal,
    discount: subtotal - payable,
    deliveryCharge,
    total: payable + deliveryCharge,
    quantity: items.reduce((s, i) => s + i.quantity, 0),
  };
}

export function availability(p: Pick<Product, 'stock'>) {
  if (p.stock <= 0) return { label: 'Out of Stock', cls: 'bg-red-100 text-red-700' };
  if (p.stock <= LOW_STOCK) return { label: `Only ${p.stock} left`, cls: 'bg-amber-100 text-amber-800' };
  return { label: 'In Stock', cls: 'bg-emerald-100 text-emerald-800' };
}

export const orderStatusCls: Record<OrderStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800',
  Confirmed: 'bg-sky-100 text-sky-800',
  Cancelled: 'bg-red-100 text-red-700',
  'Ready for Delivery': 'bg-indigo-100 text-indigo-800',
  'Out for Delivery': 'bg-violet-100 text-violet-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
};

export const paymentStatusCls: Record<PaymentStatus, string> = {
  Paid: 'bg-emerald-100 text-emerald-800',
  Unpaid: 'bg-amber-100 text-amber-800',
  Failed: 'bg-red-100 text-red-700',
  Refunded: 'bg-stone-200 text-stone-700',
};

export const UNITS = ['kg', 'g', 'litre', 'ml', 'piece', 'dozen', 'pack', 'bundle'];

export const categoryEmoji: Record<string, string> = {
  Fruits: '🍎',
  Vegetables: '🥦',
  'Dairy & Eggs': '🥛',
  'Meat & Fish': '🐟',
  Bakery: '🍞',
  Beverages: '🧃',
  Snacks: '🍪',
  Staples: '🍚',
};