import { Link } from 'react-router-dom';
import { FiCheckCircle, FiClock, FiShoppingBag, FiXCircle } from 'react-icons/fi';
import { useFetch } from '../../../hooks/useFetch';
import { EmptyState, ErrorState, StatCard, StatSkeletons } from '../../../components/ui';
import { ChartCard, StatusPie } from '../../../components/Charts';
import { fmtDate, money, orderStatusCls } from '../../../lib/utils';
import type { Order, StatusCount } from '../../../types';

interface Stats {
  totalOrders: number; pendingOrders: number; completedOrders: number; cancelledOrders: number;
  byStatus: StatusCount[]; recent: Order[];
}

export default function CustomerOverview() {
  const { data, loading, error, reload } = useFetch<Stats>('/orders/stats/customer');
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading || !data) return <StatSkeletons count={4} />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders" value={data.totalOrders} icon={<FiShoppingBag />} />
        <StatCard label="Pending Orders" value={data.pendingOrders} icon={<FiClock />} tone="amber" />
        <StatCard label="Completed Orders" value={data.completedOrders} icon={<FiCheckCircle />} tone="blue" />
        <StatCard label="Cancelled Orders" value={data.cancelledOrders} icon={<FiXCircle />} tone="red" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-sans text-lg font-bold text-brand-900 dark:text-brand-100">Recent orders</h2>
            <Link to="/dashboard/customer/orders" className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-200">View all</Link>
          </div>
          {data.recent.length === 0 ? (
            <EmptyState title="No orders placed yet" message="Your recent orders and their status will show up here." action={{ to: '/shop', label: 'Start shopping' }} />
          ) : (
            <div className="card overflow-x-auto">
              <table className="w-full min-w-lg">
                <thead className="border-b border-stone-200 bg-stone-50 dark:border-neutral-800 dark:bg-neutral-900"><tr><th className="th">Order</th><th className="th">Store</th><th className="th">Date</th><th className="th">Total</th><th className="th">Status</th></tr></thead>
                <tbody className="divide-y divide-stone-100 dark:divide-neutral-800">
                  {data.recent.map((o) => (
                    <tr key={o._id}>
                      <td className="td font-bold">{o.orderNumber}</td><td className="td">{o.storeName}</td><td className="td">{fmtDate(o.createdAt)}</td>
                      <td className="td font-semibold">{money(o.total)}</td><td className="td"><span className={`badge ${orderStatusCls[o.orderStatus]}`}>{o.orderStatus}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <ChartCard title="Orders by status"><StatusPie data={data.byStatus} /></ChartCard>
      </div>
    </div>
  );
}