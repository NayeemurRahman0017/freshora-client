import { useState } from 'react';
import { useFetch } from '../../../hooks/useFetch';
import { EmptyState, ErrorState, TableSkeleton } from '../../../components/ui';
import { fmtDate, money, paymentStatusCls } from '../../../lib/utils';
import type { PaymentStatus } from '../../../types';

interface Txn {
  _id: string; transactionId: string; orderNumber: string; customer: string; customerEmail?: string;
  amount: number; paymentMethod: string; paymentStatus: PaymentStatus; date: string;
}

export default function AdminTransactions() {
  const [status, setStatus] = useState('');
  const { data, loading, error, reload } = useFetch<Txn[]>('/admin/transactions', { status });

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <label htmlFor="ps" className="text-sm font-semibold">Payment status</label>
        <select id="ps" className="input w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          {['Paid', 'Unpaid', 'Failed', 'Refunded'].map((s) => <option key={s}>{s}</option>)}
        </select>
        {data && <span className="text-sm text-stone-500 dark:text-neutral-400">{data.length} transaction(s)</span>}
      </div>

      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <TableSkeleton /> : !data?.length ? (
        <EmptyState icon="💳" title="No payment transactions" message={status ? `No ${status.toLowerCase()} transactions found.` : 'Transactions will appear here once customers place orders.'} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-3xl">
            <thead className="border-b border-stone-200 bg-stone-50 dark:border-neutral-800 dark:bg-neutral-900"><tr>
              <th className="th">Transaction ID</th><th className="th">Order No.</th><th className="th">Customer</th><th className="th">Method</th><th className="th">Date</th><th className="th">Amount</th><th className="th">Status</th>
            </tr></thead>
            <tbody className="divide-y divide-stone-100 dark:divide-neutral-800">
              {data.map((t) => (
                <tr key={t._id} className="hover:bg-brand-50/40 dark:hover:bg-brand-900/40">
                  <td className="td font-mono text-xs">{t.transactionId}</td>
                  <td className="td font-semibold">{t.orderNumber}</td>
                  <td className="td"><p className="font-medium">{t.customer}</p><p className="text-xs text-stone-500 dark:text-neutral-400">{t.customerEmail}</p></td>
                  <td className="td">{t.paymentMethod === 'COD' ? 'Cash on Delivery' : 'SSLCommerz'}</td>
                  <td className="td">{fmtDate(t.date)}</td>
                  <td className="td font-bold">{money(t.amount)}</td>
                  <td className="td"><span className={`badge ${paymentStatusCls[t.paymentStatus]}`}>{t.paymentStatus}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}