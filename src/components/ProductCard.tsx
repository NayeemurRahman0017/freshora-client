import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEye, FiShoppingCart, FiStar } from 'react-icons/fi';
import type { Product } from '../types';
import { availability, money, PLACEHOLDER_IMG } from '../lib/utils';
import { useAddToCart } from '../hooks/useAddToCart';

export default function ProductCard({ product: p }: { product: Product }) {
  const add = useAddToCart();
  const av = availability(p);
  const out = p.stock <= 0;

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="card group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-xl"
    >
      <div className="relative aspect-4/3 overflow-hidden bg-brand-50 dark:bg-brand-900/40">
        <img
          src={p.image}
          alt={p.name}
          loading="lazy"
          onError={(e) => ((e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMG)}
          className={`size-full object-cover transition duration-500 group-hover:scale-105 ${out ? 'grayscale' : ''}`}
        />
        {p.discountPercent > 0 && (
          <span className="badge absolute left-3 top-3 bg-sun-400 text-brand-900 shadow">-{p.discountPercent}%</span>
        )}
        <span className={`badge absolute right-3 top-3 shadow-sm ${av.cls}`}>{av.label}</span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-brand-600 dark:text-brand-400">{p.category}</p>
        <h3 className="mt-1 line-clamp-1 font-sans text-base font-bold text-brand-900 dark:text-brand-100">{p.name}</h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-stone-500 dark:text-neutral-400">Sold by {p.storeName}</p>

        {Boolean(p.rating) && (
          <div className="mt-1 flex items-center gap-1.5 text-xs">
            <span className="flex text-sun-500" aria-hidden>
              {Array.from({ length: 5 }).map((_, i) => (
                <FiStar key={i} className={i < Math.round(p.rating!) ? 'fill-current' : 'opacity-30'} />
              ))}
            </span>
            <span className="font-bold text-brand-900 dark:text-brand-100">{p.rating!.toFixed(1)}</span>
            <span className="text-stone-400 dark:text-neutral-500">({p.ratingCount} review{p.ratingCount === 1 ? '' : 's'})</span>
          </div>
        )}

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-xl font-bold text-brand-800 dark:text-brand-100">{money(p.finalPrice)}</span>
          {p.discountPercent > 0 && <span className="text-sm text-stone-400 dark:text-neutral-500 line-through">{money(p.price)}</span>}
          <span className="text-xs text-stone-500 dark:text-neutral-400">/ {p.unit}</span>
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
          <Link to={`/product/${p._id}`} className="btn-outline btn-sm">
            <FiEye /> View Details
          </Link>
          <button onClick={() => add(p)} disabled={out} className="btn-primary btn-sm">
            <FiShoppingCart /> Add to Cart
          </button>
        </div>
      </div>
    </motion.article>
  );
}