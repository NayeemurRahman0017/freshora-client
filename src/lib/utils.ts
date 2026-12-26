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
  Refunded: 'bg-stone-200 dark:bg-neutral-700 text-stone-700 dark:text-neutral-300',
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

/** Payloads above this are re-encoded: base64 adds ~33% and Vercel caps request bodies at ~4.5 MB. */
const REENCODE_OVER = 400 * 1024;
/** Hard cap on the canvas dimensions so product cards stay crisp without bloating the upload. */
const MAX_DIMENSION = 1600;

/**
 * Shrinks a picked image in the browser before it is sent to `/api/upload`.
 * Large photos are resized to `MAX_DIMENSION` on the longest side and re-encoded
 * as JPEG, which keeps the base64 body safely under Vercel's 4.5 MB limit.
 * Returns the original file whenever re-encoding would not make it smaller
 * (or fails), so uploading never breaks.
 */
export async function downscaleImage(file: File, quality = 0.85): Promise<File> {
  if (file.size <= REENCODE_OVER) return file;
  let url = '';
  try {
    url = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unreadable image'));
      el.src = url;
    });
    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight));
    if (scale === 1 && file.size <= 2 * 1024 * 1024) return file;

    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    // Flatten transparency so PNG cut-outs do not turn black when saved as JPEG.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob || blob.size >= file.size) return file;
    const base = file.name.replace(/\.[^.]+$/, '') || 'image';
    return new File([blob], `${base}.jpg`, { type: 'image/jpeg' });
  } catch {
    return file;
  } finally {
    if (url) URL.revokeObjectURL(url);
  }
}