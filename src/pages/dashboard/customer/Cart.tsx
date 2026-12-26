import { Link, useNavigate } from 'react-router-dom';
import { FiMinus, FiPlus, FiTrash2 } from 'react-icons/fi';
import { useCart } from '../../../context/CartContext';
import { EmptyState } from '../../../components/ui';
import { money, PLACEHOLDER_IMG, FREE_DELIVERY_ABOVE } from '../../../lib/utils';

export function CartSummary({ showCheckout = false }: { showCheckout?: boolean }) {
  const { items, totals } = useCart();
  const navigate = useNavigate();
  const toFree = FREE_DELIVERY_ABOVE - (totals.subtotal - totals.discount);
  return (
    <aside className="card h-fit space-y-3 p-6 lg:sticky lg:top-24">
      <h2 className="font-sans text-lg font-bold text-brand-900 dark:text-brand-100">Order summary</h2>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-stone-600 dark:text-neutral-400">Total quantity</dt><dd className="font-semibold">{totals.quantity}</dd></div>
        <div className="flex justify-between"><dt className="text-stone-600 dark:text-neutral-400">Subtotal</dt><dd className="font-semibold">{money(totals.subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-stone-600 dark:text-neutral-400">Discount</dt><dd className="font-semibold text-emerald-700 dark:text-emerald-400">−{money(totals.discount)}</dd></div>
        <div className="flex justify-between"><dt className="text-stone-600 dark:text-neutral-400">Delivery charge</dt><dd className="font-semibold">{totals.deliveryCharge === 0 ? 'Free' : money(totals.deliveryCharge)}</dd></div>
        <div className="flex justify-between border-t border-stone-200 pt-3 text-base dark:border-neutral-800"><dt className="font-bold">Total payable</dt><dd className="text-xl font-bold text-brand-800 dark:text-brand-100">{money(totals.total)}</dd></div>
      </dl>
      {totals.deliveryCharge > 0 && items.length > 0 && <p className="rounded-lg bg-amber-50 p-2.5 text-xs text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">Add {money(toFree)} more for free delivery.</p>}
      {showCheckout && (
        <button className="btn-primary w-full py-3" disabled={items.length === 0} onClick={() => navigate('/dashboard/customer/checkout')}>Proceed to Checkout</button>
      )}
    </aside>
  );
}

export default function Cart() {
  const { items, setQuantity, removeItem, clear } = useCart();

  if (items.length === 0)
    return <EmptyState icon="🧺" title="Your cart is empty" message="Looks like you haven't added any groceries yet." action={{ to: '/shop', label: 'Browse products' }} />;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm text-stone-600 dark:text-neutral-400">Items from <strong>{items[0].storeName}</strong></p>
          <button onClick={() => window.confirm('Remove all items from your cart?') && clear()} className="text-sm font-semibold text-red-600 hover:underline dark:text-red-400">Clear cart</button>
        </div>
        {items.map((i) => (
          <div key={i.productId} className="card flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
            <img src={i.image} alt={i.name} onError={(e) => ((e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMG)} className="size-20 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <Link to={`/product/${i.productId}`} className="line-clamp-1 font-bold text-brand-900 hover:underline dark:text-brand-100">{i.name}</Link>
              <p className="text-xs text-stone-500 dark:text-neutral-400">{i.storeName}</p>
              <p className="mt-1 text-sm"><span className="font-bold text-brand-800 dark:text-brand-100">{money(i.price)}</span>{i.originalPrice > i.price && <span className="ml-2 text-xs text-stone-400 line-through dark:text-neutral-500">{money(i.originalPrice)}</span>} <span className="text-xs text-stone-500 dark:text-neutral-400">/ {i.unit}</span></p>
            </div>
            <div className="flex items-center rounded-xl border border-stone-300 dark:border-neutral-700">
              <button className="grid size-9 place-items-center hover:bg-brand-50 disabled:opacity-40 dark:hover:bg-brand-900/40" disabled={i.quantity <= 1} onClick={() => setQuantity(i.productId, i.quantity - 1)} aria-label="Decrease quantity"><FiMinus /></button>
              <span className="w-9 text-center text-sm font-bold">{i.quantity}</span>
              <button className="grid size-9 place-items-center hover:bg-brand-50 disabled:opacity-40 dark:hover:bg-brand-900/40" disabled={i.quantity >= i.stock} onClick={() => setQuantity(i.productId, i.quantity + 1)} aria-label="Increase quantity"><FiPlus /></button>
            </div>
            <p className="w-24 text-right font-bold">{money(i.price * i.quantity)}</p>
            <button onClick={() => removeItem(i.productId)} className="grid size-9 place-items-center rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40" aria-label={`Remove ${i.name}`}><FiTrash2 /></button>
          </div>
        ))}
      </div>
      <CartSummary showCheckout />
    </div>
  );
}