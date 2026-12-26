import { useEffect } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiAlertCircle, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { useCart } from '../context/CartContext';

const copy = {
  success: { icon: <FiCheckCircle />, color: 'text-emerald-600 dark:text-emerald-400', title: 'Payment successful!', msg: 'Thank you! Your order has been placed and the store has been notified.' },
  fail: { icon: <FiXCircle />, color: 'text-red-600 dark:text-red-400', title: 'Payment failed', msg: 'We could not complete your payment. No money was taken and your order was not placed. Your cart is still saved.' },
  cancel: { icon: <FiAlertCircle />, color: 'text-amber-600 dark:text-amber-400', title: 'Payment cancelled', msg: 'You cancelled the payment. Your cart is still saved, so you can try again whenever you like.' },
} as const;

export default function PaymentResult() {
  const { status } = useParams();
  const [sp] = useSearchParams();
  const { clear } = useCart();
  const valid = status === 'success' || status === 'fail' || status === 'cancel';

  useEffect(() => {
    if (status === 'success') clear(); // clear the cart only after a successful order
  }, [status, clear]);

  if (!valid) return <Navigate to="/404" replace />;
  const c = copy[status];
  const order = sp.get('order');
  const tran = sp.get('tran');

  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-16">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card w-full max-w-lg p-8 text-center">
        <span className={`mx-auto block text-6xl ${c.color}`}>{c.icon}</span>
        <h1 className="mt-4 text-3xl font-bold text-brand-900 dark:text-brand-100">{c.title}</h1>
        <p className="mt-3 text-stone-600 dark:text-neutral-400">{c.msg}</p>
        {(order || tran) && (
          <dl className="mt-6 space-y-1 rounded-xl bg-brand-50 p-4 text-left text-sm dark:bg-brand-900/40">
            {order && <div className="flex justify-between"><dt className="text-stone-500 dark:text-neutral-400">Order</dt><dd className="font-bold">{order}</dd></div>}
            {tran && <div className="flex justify-between gap-4"><dt className="text-stone-500 dark:text-neutral-400">Transaction ID</dt><dd className="break-all font-bold">{tran}</dd></div>}
          </dl>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {status === 'success' ? (
            <Link to="/dashboard/customer/orders" className="btn-primary">View My Orders</Link>
          ) : (
            <Link to="/dashboard/customer/cart" className="btn-primary">Back to Cart</Link>
          )}
          <Link to="/shop" className="btn-outline">Continue Shopping</Link>
        </div>
      </motion.div>
    </div>
  );
}