import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { useFetch } from '../../../hooks/useFetch';
import { api, errMsg } from '../../../lib/api';
import { EmptyState, ErrorState, TableSkeleton } from '../../../components/ui';
import { fmtDate, money, orderStatusCls, paymentStatusCls } from '../../../lib/utils';
import type { Order } from '../../../types';

export default function CustomerOrders() {
  const { data, loading, error, reload, setData } = useFetch<Order[]>('/orders/mine');
  const [open, setOpen] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const cancel = async (o: Order) => {
    if (!window.confirm(`Cancel order ${o.orderNumber}?`)) return;
    setBusyId(o._id);
    try {
      const { data: res } = await api.patch<{ message: string; order: Order }>(`/orders/${o._id}/cancel`, {});
      setData((prev) => prev && prev.map((x) => (x._id === o._id ? res.order : x)));
      toast.success(res.message);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyId(null);
    }
  };

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <TableSkeleton />;
  if (!data?.length) return <EmptyState icon="📦" title="No orders placed yet" message="When you place an order it will appear here so you can track it." action={{ to: '/shop', label: 'Start shopping' }} />;

  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-4xl">
        <thead className="border-b border-stone-200 bg-stone-50 dark:border-neutral-800 dark:bg-neutral-900"><tr>
          <th className="th" /><th className="th">Order No.</th><th className="th">Store</th><th className="th">Date</th><th className="th">Total</th><th className="th">Payment</th><th className="th">Status</th><th className="th text-right">Action</th>
        </tr></thead>
        <tbody className="divide-y divide-stone-100 dark:divide-neutral-800">
          {data.map((o) => (
            <Fragment key={o._id}>
              <tr className="hover:bg-brand-50/40 dark:hover:bg-brand-900/40">
                <td className="td"><button onClick={() => setOpen(open === o._id ? null : o._id)} aria-label="Toggle details" className="grid size-8 place-items-center rounded-lg hover:bg-stone-100 dark:hover:bg-neutral-800">{open === o._id ? <FiChevronUp /> : <FiChevronDown />}</button></td>
                <td className="td font-bold">{o.orderNumber}</td>
                <td className="td">{o.storeName}</td>
                <td className="td">{fmtDate(o.createdAt)}</td>
                <td className="td font-bold">{money(o.total)}</td>
                <td className="td"><span className={`badge ${paymentStatusCls[o.paymentStatus]}`}>{o.paymentStatus}</span></td>
                <td className="td"><span className={`badge ${orderStatusCls[o.orderStatus]}`}>{o.orderStatus}</span></td>
                <td className="td text-right">
                  {['Pending', 'Confirmed'].includes(o.orderStatus) ? (
                    <button disabled={busyId === o._id} onClick={() => cancel(o)} className="btn-danger btn-sm">Cancel</button>
                  ) : o.orderStatus === 'Delivered' ? (
                    <button onClick={() => setOpen(open === o._id ? null : o._id)} className="btn-outline btn-sm">Write a review</button>
                  ) : <span className="text-xs text-stone-400 dark:text-neutral-500">—</span>}
                </td>
              </tr>
              {open === o._id && (
                <tr className="bg-stone-50 dark:bg-neutral-800/60"><td colSpan={8} className="px-6 py-4">
                  <div className="grid gap-6 md:grid-cols-2">
                    <ul className="space-y-1 text-sm">{o.items.map((i) => <li key={i.product} className="flex justify-between gap-4"><span>{i.name} × {i.quantity} {i.unit}{o.orderStatus === 'Delivered' && <Link to={`/product/${i.product}`} className="ml-2 text-xs font-bold text-brand-600 hover:underline dark:text-brand-200">Write a review</Link>}</span><span className="font-semibold">{money(i.price * i.quantity)}</span></li>)}
                      <li className="border-t border-stone-200 pt-2 text-xs text-stone-500 dark:border-neutral-800 dark:text-neutral-400">Subtotal {money(o.subtotal)} · Discount −{money(o.discount)} · Delivery {money(o.deliveryCharge)}</li></ul>
                    <div className="text-sm"><p className="font-bold">{o.delivery.name} · {o.delivery.phone}</p><p className="text-stone-600 dark:text-neutral-400">{o.delivery.address}</p>
                      <p className="mt-2 text-xs text-stone-500 dark:text-neutral-400">{o.paymentMethod === 'COD' ? 'Cash on Delivery' : 'SSLCommerz'} · <span className="font-mono">{o.transactionId}</span></p></div>
                  </div>
                </td></tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}