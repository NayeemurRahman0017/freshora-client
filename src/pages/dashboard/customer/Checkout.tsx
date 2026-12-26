import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiCreditCard, FiDollarSign } from 'react-icons/fi';
import { useAuth } from '../../../context/AuthContext';
import { useCart } from '../../../context/CartContext';
import { api, errMsg } from '../../../lib/api';
import { EmptyState, Spinner } from '../../../components/ui';
import { CartSummary } from './Cart';
import { money } from '../../../lib/utils';
import type { Order } from '../../../types';

export default function Checkout() {
  const { user } = useAuth();
  const { items, clear } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [delivery, setDelivery] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', address: user?.address ?? '' });
  const [method, setMethod] = useState<'COD' | 'SSLCommerz'>('COD');
  const [busy, setBusy] = useState(false);

  if (items.length === 0)
    return <EmptyState icon="🧺" title="Nothing to check out" message="Add some groceries to your cart first." action={{ to: '/shop', label: 'Browse products' }} />;

  const set = (k: keyof typeof delivery) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDelivery((d) => ({ ...d, [k]: e.target.value }));

  const submitAddress = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[+\d][\d\s-]{6,}$/.test(delivery.phone.trim())) return toast.error('Enter a valid contact number');
    setStep(2);
  };

  const placeOrder = async () => {
    setBusy(true);
    try {
      const { data } = await api.post<{ order: Order; gatewayUrl?: string }>('/orders', {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        delivery,
        paymentMethod: method,
      });
      if (method === 'SSLCommerz' && data.gatewayUrl) {
        toast.loading('Redirecting to secure payment…');
        window.location.href = data.gatewayUrl; // cart is cleared on /payment/success
        return;
      }
      clear();
      toast.success(`Order ${data.order.orderNumber} placed successfully!`);
      navigate('/dashboard/customer/orders');
    } catch (e) {
      toast.error(errMsg(e));
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-6">
        <ol className="flex items-center gap-3 text-sm font-semibold">
          {['Delivery address', 'Payment'].map((l, n) => (
            <li key={l} className={`flex items-center gap-2 ${step >= n + 1 ? 'text-brand-800 dark:text-brand-100' : 'text-stone-400 dark:text-neutral-500'}`}>
              <span className={`grid size-7 place-items-center rounded-full text-xs ${step >= n + 1 ? 'bg-brand-700 text-white' : 'bg-stone-200 dark:bg-neutral-700'}`}>{n + 1}</span>{l}{n === 0 && <span className="mx-1 h-px w-8 bg-stone-300 dark:bg-neutral-700" />}
            </li>
          ))}
        </ol>

        {step === 1 ? (
          <form onSubmit={submitAddress} className="card space-y-4 p-6">
            <h2 className="font-sans text-lg font-bold text-brand-900 dark:text-brand-100">Delivery information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="cn">Customer Name</label><input id="cn" required className="input" value={delivery.name} onChange={set('name')} /></div>
              <div><label className="label" htmlFor="cp">Contact Number</label><input id="cp" required inputMode="tel" className="input" placeholder="01XXXXXXXXX" value={delivery.phone} onChange={set('phone')} /></div>
            </div>
            <div><label className="label" htmlFor="ca">Delivery Address</label><textarea id="ca" required rows={3} className="input" placeholder="House, road, area, city" value={delivery.address} onChange={set('address')} /></div>
            <button className="btn-primary px-8 py-3">Continue to Checkout</button>
          </form>
        ) : (
          <div className="card space-y-5 p-6">
            <div className="flex items-start justify-between gap-4 rounded-xl bg-brand-50 p-4 text-sm dark:bg-brand-900/40">
              <div><p className="font-bold text-brand-900 dark:text-brand-100">Delivering to {delivery.name}</p><p className="text-stone-600 dark:text-neutral-400">{delivery.phone}</p><p className="text-stone-600 dark:text-neutral-400">{delivery.address}</p></div>
              <button onClick={() => setStep(1)} className="font-semibold text-brand-700 hover:underline dark:text-brand-200">Edit</button>
            </div>

            <h2 className="font-sans text-lg font-bold text-brand-900 dark:text-brand-100">Payment method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { v: 'COD' as const, t: 'Cash on Delivery', d: 'Pay in cash when your groceries arrive.', i: <FiDollarSign /> },
                { v: 'SSLCommerz' as const, t: 'Pay Online (SSLCommerz)', d: 'Cards, mobile banking & net banking.', i: <FiCreditCard /> },
              ].map((o) => (
                <label key={o.v} className={`cursor-pointer rounded-xl border-2 p-4 transition ${method === o.v ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/40' : 'border-stone-200 hover:border-brand-200 dark:border-neutral-800'}`}>
                  <input type="radio" name="pay" className="sr-only" checked={method === o.v} onChange={() => setMethod(o.v)} />
                  <span className="flex items-center gap-2 font-bold text-brand-900 dark:text-brand-100">{o.i} {o.t}</span>
                  <span className="mt-1 block text-xs text-stone-500 dark:text-neutral-400">{o.d}</span>
                </label>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button onClick={() => setStep(1)} className="btn-outline" disabled={busy}>Back</button>
              <button onClick={placeOrder} disabled={busy} className="btn-primary flex-1 py-3 sm:flex-none sm:px-10">
                {busy && <Spinner />} {busy ? 'Placing order…' : method === 'COD' ? 'Place Order' : 'Pay Now'}
              </button>
            </div>
          </div>
        )}
        <Link to="/dashboard/customer/cart" className="inline-block text-sm font-semibold text-brand-700 hover:underline dark:text-brand-200">← Back to cart</Link>
      </div>
      <div className="space-y-4">
        <CartSummary />
        <p className="text-center text-xs text-stone-500 dark:text-neutral-400">{items.length} item type(s) · {money(items.reduce((s, i) => s + i.price * i.quantity, 0))} before delivery</p>
      </div>
    </div>
  );
}