import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DailyPoint, StatusCount } from '../types';

const COLORS: Record<string, string> = {
  Pending: '#f59e0b',
  Confirmed: '#0ea5e9',
  Cancelled: '#ef4444',
  'Ready for Delivery': '#6366f1',
  'Out for Delivery': '#8b5cf6',
  Delivered: '#16a34a',
};

export function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-5">
      <h3 className="mb-4 font-sans text-base font-bold text-brand-900 dark:text-brand-100">{title}</h3>
      <div className="h-72 w-full">{children}</div>
    </div>
  );
}

export function StatusBar({ data }: { data: StatusCount[] }) {
  return (
    <ResponsiveContainer>
      <BarChart data={data} margin={{ left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
        <XAxis dataKey="status" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
        <Tooltip cursor={{ fill: '#f0fdf4' }} />
        <Bar dataKey="count" name="Orders" radius={[6, 6, 0, 0]}>
          {data.map((d) => <Cell key={d.status} fill={COLORS[d.status]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatusPie({ data }: { data: StatusCount[] }) {
  const filtered = data.filter((d) => d.count > 0);
  if (!filtered.length) return <p className="grid h-full place-items-center text-sm text-stone-500 dark:text-neutral-400">No order data yet</p>;
  return (
    <ResponsiveContainer>
      <PieChart>
        <Pie data={filtered} dataKey="count" nameKey="status" innerRadius={55} outerRadius={95} paddingAngle={3}>
          {filtered.map((d) => <Cell key={d.status} fill={COLORS[d.status]} />)}
        </Pie>
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function RevenueArea({ data }: { data: DailyPoint[] }) {
  return (
    <ResponsiveContainer>
      <AreaChart data={data} margin={{ left: -10 }}>
        <defs>
          <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#15803d" stopOpacity={0.45} />
            <stop offset="95%" stopColor="#15803d" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip formatter={(v) => [`৳${Number(v ?? 0).toLocaleString()}`, 'Revenue']} />
        <Area type="monotone" dataKey="revenue" stroke="#15803d" strokeWidth={2.5} fill="url(#rev)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}