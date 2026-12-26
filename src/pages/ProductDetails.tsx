import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiMapPin, FiMinus, FiPlus, FiShoppingCart, FiTruck } from 'react-icons/fi';
import { useFetch } from '../hooks/useFetch';
import { useAddToCart } from '../hooks/useAddToCart';
import type { Product, Store } from '../types';
import { ErrorState, Skeleton } from '../components/ui';
import Reviews from '../components/Reviews';
import { availability, money, PLACEHOLDER_IMG } from '../lib/utils';

export default function ProductDetails() {
  const { id } = useParams();
  const { data: p, loading, error, reload } = useFetch<Product>(`/products/${id}`);
  const add = useAddToCart();
  const [qty, setQty] = useState(1);

  if (loading)
    return (
      <div className="container-x grid gap-10 py-12 md:grid-cols-2">
        <Skeleton className="aspect-4/3" />
        <div className="space-y-4"><Skeleton className="h-6 w-1/4" /><Skeleton className="h-10 w-3/4" /><Skeleton className="h-8 w-1/3" /><Skeleton className="h-28" /><Skeleton className="h-12" /></div>
      </div>
    );
  if (error || !p) return <div className="container-x py-16"><ErrorState message={error ?? 'Product not found'} onRetry={reload} /></div>;

  const av = availability(p);
  const store = typeof p.store === 'object' ? (p.store as Store) : null;
  const out = p.stock <= 0;

  return (
    <div className="container-x py-10">
      <Link to="/shop" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 dark:text-brand-200 hover:underline"><FiArrowLeft /> Back to shop</Link>

      <div className="grid gap-10 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="relative overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
          <img src={p.image} alt={p.name} onError={(e) => ((e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMG)} className="aspect-4/3 size-full object-cover" />
          {p.discountPercent > 0 && <span className="badge absolute left-4 top-4 bg-sun-400 px-3 py-1 text-sm text-brand-900 shadow">-{p.discountPercent}% OFF</span>}
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}>
          <span className="badge bg-brand-100 text-brand-800 dark:bg-brand-900/60 dark:text-brand-100">{p.category}</span>
          <h1 className="mt-3 text-3xl font-bold text-brand-900 dark:text-brand-100 sm:text-4xl">{p.name}</h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold text-brand-800 dark:text-brand-100">{money(p.finalPrice)}</span>
            {p.discountPercent > 0 && (<><span className="text-lg text-stone-400 dark:text-neutral-500 line-through">{money(p.price)}</span><span className="badge bg-red-100 text-red-700">Save {money(p.price - p.finalPrice)}</span></>)}
            <span className="text-sm text-stone-500 dark:text-neutral-400">per {p.unit}</span>
          </div>

          <div className="mt-4 flex items-center gap-3 text-sm">
            <span className={`badge ${av.cls}`}>{av.label}</span>
            <span className="text-stone-500 dark:text-neutral-400">{p.stock} {p.unit} available</span>
          </div>

          <p className="mt-6 leading-relaxed text-stone-700 dark:text-neutral-300">{p.description || 'No description provided.'}</p>

          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-brand-50 p-4 text-sm dark:bg-brand-900/40">
            <div><dt className="text-stone-500 dark:text-neutral-400">Unit</dt><dd className="font-bold capitalize">{p.unit}</dd></div>
            <div><dt className="text-stone-500 dark:text-neutral-400">Regular price</dt><dd className="font-bold">{money(p.price)}</dd></div>
            <div><dt className="text-stone-500 dark:text-neutral-400">Discounted price</dt><dd className="font-bold">{p.discountPercent > 0 ? money(p.finalPrice) : '—'}</dd></div>
            <div><dt className="text-stone-500 dark:text-neutral-400">Stock</dt><dd className="font-bold">{p.stock}</dd></div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-xl border border-stone-300 bg-white dark:border-neutral-700 dark:bg-neutral-900">
              <button className="grid size-11 place-items-center hover:bg-brand-50 dark:hover:bg-brand-900/40" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><FiMinus /></button>
              <span className="w-10 text-center font-bold" aria-live="polite">{qty}</span>
              <button className="grid size-11 place-items-center hover:bg-brand-50 dark:hover:bg-brand-900/40" onClick={() => setQty((q) => Math.min(p.stock || 1, q + 1))} aria-label="Increase quantity"><FiPlus /></button>
            </div>
            <button disabled={out} onClick={() => add(p, qty)} className="btn-primary flex-1 px-6 py-3 text-base sm:flex-none">
              <FiShoppingCart /> {out ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>

          <div className="card mt-8 p-5">
            <h2 className="font-sans text-sm font-bold uppercase tracking-wide text-stone-500 dark:text-neutral-400">Store information</h2>
            <p className="mt-2 text-lg font-bold text-brand-900 dark:text-brand-100">{store?.name ?? p.storeName}</p>
            {store?.address && <p className="mt-1 flex items-center gap-2 text-sm text-stone-600 dark:text-neutral-400"><FiMapPin /> {store.address}</p>}
            {store?.description && <p className="mt-2 text-sm text-stone-600 dark:text-neutral-400">{store.description}</p>}
            <p className="mt-3 flex items-center gap-2 text-sm text-brand-700 dark:text-brand-200"><FiTruck /> Free delivery on orders above ৳1,500</p>
          </div>
        </motion.div>
      </div>

      <Reviews productId={p._id} />
    </div>
  );
}