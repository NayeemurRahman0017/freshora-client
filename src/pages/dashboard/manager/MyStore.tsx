import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEdit2, FiSearch, FiTrash2 } from 'react-icons/fi';
import { useFetch } from '../../../hooks/useFetch';
import { api, errMsg } from '../../../lib/api';
import { EmptyState, ErrorState, TableSkeleton } from '../../../components/ui';
import { availability, money, PLACEHOLDER_IMG } from '../../../lib/utils';
import type { Product } from '../../../types';

export default function MyStore() {
  const { data, loading, error, reload } = useFetch<Product[]>('/products/mine');
  const [q, setQ] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const list = useMemo(() => (data ?? []).filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(q.toLowerCase())), [data, q]);

  const remove = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    setBusyId(p._id);
    try {
      await api.delete(`/products/${p._id}`);
      toast.success('Product deleted');
      reload(); // refresh list automatically
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyId(null);
    }
  };

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <TableSkeleton />;
  if (!data?.length) return <EmptyState icon="📦" title="No products in your store" message="Add your first grocery product to start selling." action={{ to: '/dashboard/manager/add-product', label: 'Add a product' }} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 dark:text-neutral-500" />
          <input className="input pl-10" placeholder="Search your products…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Link to="/dashboard/manager/add-product" className="btn-primary">+ Add Product</Link>
      </div>

      {list.length === 0 ? <EmptyState icon="🔍" title="No matching products" message="Try a different search term." /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-208">
            <thead className="border-b border-stone-200 bg-stone-50 dark:border-neutral-800 dark:bg-neutral-900"><tr>
              <th className="th">Product</th><th className="th">Category</th><th className="th">Price</th><th className="th">Stock</th><th className="th">Availability</th><th className="th text-right">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-stone-100 dark:divide-neutral-800">
              {list.map((p) => {
                const av = availability(p);
                return (
                  <tr key={p._id} className="hover:bg-brand-50/40 dark:hover:bg-brand-900/40">
                    <td className="td"><div className="flex items-center gap-3">
                      <img src={p.image} alt="" onError={(e) => ((e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMG)} className="size-12 rounded-lg object-cover" />
                      <div><p className="font-bold text-brand-900 dark:text-brand-100">{p.name}</p><p className="text-xs text-stone-500 dark:text-neutral-400">per {p.unit}</p></div>
                    </div></td>
                    <td className="td">{p.category}</td>
                    <td className="td"><span className="font-bold">{money(p.finalPrice)}</span>{p.discountPercent > 0 && <span className="ml-2 text-xs text-stone-400 line-through dark:text-neutral-500">{money(p.price)}</span>}</td>
                    <td className="td">{p.stock}</td>
                    <td className="td"><span className={`badge ${av.cls}`}>{av.label}</span></td>
                    <td className="td"><div className="flex justify-end gap-2">
                      <Link to={`/dashboard/manager/edit-product/${p._id}`} className="btn-outline btn-sm"><FiEdit2 /> Edit</Link>
                      <button disabled={busyId === p._id} onClick={() => remove(p)} className="btn-danger btn-sm"><FiTrash2 /> Delete</button>
                    </div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}