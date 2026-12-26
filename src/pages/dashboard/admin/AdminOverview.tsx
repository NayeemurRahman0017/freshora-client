import { FiBox, FiCheckCircle, FiClock, FiDollarSign, FiShoppingBag, FiShoppingCart, FiUsers } from 'react-icons/fi';
import { FaStore } from 'react-icons/fa6';
import { useFetch } from '../../../hooks/useFetch';
import { ErrorState, StatCard, StatSkeletons } from '../../../components/ui';
import { ChartCard, RevenueArea, StatusBar } from '../../../components/Charts';
import { money } from '../../../lib/utils';
import type { DailyPoint, StatusCount } from '../../../types';

interface Stats {
  totalCustomers: number; totalManagers: number; totalStores: number; totalProducts: number;
  totalOrders: number; pendingOrders: number; deliveredOrders: number; totalRevenue: number;
  byStatus: StatusCount[]; daily: DailyPoint[];
}

export default function AdminOverview() {
  const { data, loading, error, reload } = useFetch<Stats>('/admin/stats');
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading || !data) return <StatSkeletons />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Customers" value={data.totalCustomers} icon={<FiUsers />} />
        <StatCard label="Total Store Managers" value={data.totalManagers} icon={<FiUsers />} tone="blue" />
        <StatCard label="Total Stores" value={data.totalStores} icon={<FaStore />} tone="violet" />
        <StatCard label="Total Products" value={data.totalProducts} icon={<FiBox />} tone="amber" />
        <StatCard label="Total Orders" value={data.totalOrders} icon={<FiShoppingCart />} />
        <StatCard label="Pending Orders" value={data.pendingOrders} icon={<FiClock />} tone="amber" />
        <StatCard label="Delivered Orders" value={data.deliveredOrders} icon={<FiCheckCircle />} />
        <StatCard label="Total Revenue" value={money(data.totalRevenue)} icon={<FiDollarSign />} tone="green" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Revenue – last 7 days (paid orders)"><RevenueArea data={data.daily} /></ChartCard>
        <ChartCard title="Orders by status"><StatusBar data={data.byStatus} /></ChartCard>
      </div>
      <p className="flex items-center gap-2 text-xs text-stone-500 dark:text-neutral-400"><FiShoppingBag /> Revenue counts only successful (Paid) payments.</p>
    </div>
  );
}