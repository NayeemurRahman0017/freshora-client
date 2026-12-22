import { FiAlertTriangle, FiBox, FiCheckCircle, FiClock, FiDollarSign, FiShoppingCart, FiSlash, FiTrendingUp } from 'react-icons/fi';
import { useFetch } from '../../../hooks/useFetch';
import { ErrorState, StatCard, StatSkeletons } from '../../../components/ui';
import { ChartCard, RevenueArea, StatusBar } from '../../../components/Charts';
import { money } from '../../../lib/utils';
import type { DailyPoint, StatusCount } from '../../../types';

interface Stats {
  totalProducts: number; availableProducts: number; lowStockProducts: number; outOfStockProducts: number;
  totalOrders: number; pendingOrders: number; completedOrders: number; totalSales: number;
  byStatus: StatusCount[]; daily: DailyPoint[];
}

export default function ManagerOverview() {
  const { data, loading, error, reload } = useFetch<Stats>('/orders/stats/manager');
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading || !data) return <StatSkeletons />;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Products" value={data.totalProducts} icon={<FiBox />} />
        <StatCard label="Available Products" value={data.availableProducts} icon={<FiCheckCircle />} />
        <StatCard label="Low Stock Products" value={data.lowStockProducts} icon={<FiAlertTriangle />} tone="amber" />
        <StatCard label="Out of Stock" value={data.outOfStockProducts} icon={<FiSlash />} tone="red" />
        <StatCard label="Total Orders" value={data.totalOrders} icon={<FiShoppingCart />} tone="blue" />
        <StatCard label="Pending Orders" value={data.pendingOrders} icon={<FiClock />} tone="amber" />
        <StatCard label="Completed Orders" value={data.completedOrders} icon={<FiTrendingUp />} />
        <StatCard label="Total Sales" value={money(data.totalSales)} icon={<FiDollarSign />} tone="violet" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Sales – last 7 days"><RevenueArea data={data.daily} /></ChartCard>
        <ChartCard title="Orders by status"><StatusBar data={data.byStatus} /></ChartCard>
      </div>
    </div>
  );
}