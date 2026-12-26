import { Fragment, useState } from 'react';
import toast from 'react-hot-toast';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { useFetch } from '../../../hooks/useFetch';
import { api, errMsg } from '../../../lib/api';
import { EmptyState, ErrorState, TableSkeleton } from '../../../components/ui';
import { fmtDate, money, orderStatusCls, paymentStatusCls } from '../../../lib/utils';
import type { Order, OrderStatus } from '../../../types';

const STATUSES: OrderStatus[] = ['Pending', 'Confirmed', 'Ready for Delivery', 'Out for Delivery', 'Delivered', 'Cancelled'];

export default function ManagerOrders() {
  const { data, loading, error, reload, setData } = useFetch<Order[]>('/orders/manager');
  const [open, setOpen] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const update = async (o: Order, status: OrderStatus) => {
    if (status === 'Cancelled' && !window.confirm('Cancel this order? Stock will be returned.')) return;
    setBusyId(o._id);
    try {
      const { data: res } = await api.patch<{ message: string; order: Order }>(`/orders/${o._id}/status`, { status });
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
  if (!data?.length) return <EmptyState icon="📭" title="No orders yet" message="Orders from customers of your store will appear here." />;

  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-240">
        <thead className="border-b border-stone-200 bg-stone-50 dark:border-neutral-800 dark:bg-neutral-900"><tr>
          <th className="th" /><th className="th">Order No.</th><th className="th">Customer</th><th className="th">Date</th><th className="th">Total</th><th className="th">Payment</th><th className="th">Order Status</th>
        </tr></thead>
        <tbody className="divide-y divide-stone-100 dark:divide-neutral-800">
          {data.map((o) => {
            const customer = typeof o.customer === 'object' ? o.customer : null;
            const locked = o.orderStatus === 'Delivered' || o.orderStatus === 'Cancelled';
            return (
              <Fragment key={o._id}>
                <tr className="hover:bg-brand-50/40 dark:hover:bg-brand-900/40">
                  <td className="td"><button onClick={() => setOpen(open === o._id ? null : o._id)} aria-label="Toggle details" className="grid size-8 place-items-center rounded-lg hover:bg-stone-100 dark:hover:bg-neutral-800">{open === o._id ? <FiChevronUp /> : <FiChevronDown />}</button></td>
                  <td className="td font-bold">{o.orderNumber}</td>
                  <td className="td">{customer?.name ?? o.delivery.name}</td>
                  <td className="td">{fmtDate(o.createdAt)}</td>
                  <td className="td font-bold">{money(o.total)}</td>
                  <td className="td"><span className={`badge ${paymentStatusCls[o.paymentStatus]}`}>{o.paymentStatus}</span><p className="mt-1 text-xs text-stone-500 dark:text-neutral-400">{o.paymentMethod === 'COD' ? 'Cash on Delivery' : 'SSLCommerz'}</p></td>
                  <td className="td">
                    {locked ? <span className={`badge ${orderStatusCls[o.orderStatus]}`}>{o.orderStatus}</span> : (
                      <select aria-label="Update order status" disabled={busyId === o._id} value={o.orderStatus} onChange={(e) => update(o, e.target.value as OrderStatus)} className="input w-44 py-1.5">
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    )}
                  </td>
                </tr>
                {open === o._id && (
                  <tr className="bg-stone-50 dark:bg-neutral-900"><td colSpan={7} className="px-6 py-4">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <h4 className="mb-2 font-sans text-sm font-bold">Items</h4>
                        <ul className="space-y-1 text-sm">{o.items.map((i) => <li key={i.product} className="flex justify-between"><span>{i.name} × {i.quantity} {i.unit}</span><span className="font-semibold">{money(i.price * i.quantity)}</span></li>)}</ul>
                        <p className="mt-2 border-t border-stone-200 pt-2 text-xs text-stone-500 dark:border-neutral-800 dark:text-neutral-400">Subtotal {money(o.subtotal)} · Discount −{money(o.discount)} · Delivery {money(o.deliveryCharge)}</p>
                      </div>
                      <div className="text-sm">
                        <h4 className="mb-2 font-sans text-sm font-bold">Delivery details</h4>
                        <p>{o.delivery.name} · {o.delivery.phone}</p>
                        <p className="text-stone-600 dark:text-neutral-400">{o.delivery.address}</p>
                        <p className="mt-2 font-mono text-xs text-stone-500 dark:text-neutral-400">Txn: {o.transactionId}</p>
                      </div>
                    </div>
                  </td></tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}