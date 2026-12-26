import { useState } from 'react';
import toast from 'react-hot-toast';
import { useFetch } from '../../../hooks/useFetch';
import { api, errMsg } from '../../../lib/api';
import { Avatar, EmptyState, ErrorState, TableSkeleton } from '../../../components/ui';
import { fmtDate } from '../../../lib/utils';
import type { Store, User } from '../../../types';

export default function AdminManagers() {
  const { data, loading, error, reload, setData } = useFetch<User[]>('/admin/managers');
  const [busyId, setBusyId] = useState<string | null>(null);

  const toggle = async (m: User) => {
    setBusyId(m._id);
    try {
      const { data: res } = await api.patch<{ message: string; manager: User }>(`/admin/managers/${m._id}/status`, { isActive: !m.isActive });
      setData((prev) => prev && prev.map((x) => (x._id === m._id ? { ...x, isActive: res.manager.isActive } : x)));
      toast.success(res.message);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyId(null);
    }
  };

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <TableSkeleton />;
  if (!data?.length) return <EmptyState icon="🏪" title="No store managers yet" message="Managers who register will appear here." />;

  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-160">
        <thead className="border-b border-stone-200 bg-stone-50 dark:border-neutral-800 dark:bg-neutral-900"><tr>
          <th className="th">Manager</th><th className="th">Store</th><th className="th">Joined</th><th className="th">Status</th><th className="th text-right">Action</th>
        </tr></thead>
        <tbody className="divide-y divide-stone-100 dark:divide-neutral-800">
          {data.map((m) => (
            <tr key={m._id} className="hover:bg-brand-50/40 dark:hover:bg-brand-900/40">
              <td className="td"><div className="flex items-center gap-3"><Avatar name={m.name} src={m.photoURL} /><div><p className="font-bold text-brand-900 dark:text-brand-100">{m.name}</p><p className="text-xs text-stone-500 dark:text-neutral-400">{m.email}</p></div></div></td>
              <td className="td">{(m.store as Store | undefined)?.name ?? '—'}</td>
              <td className="td">{fmtDate(m.createdAt)}</td>
              <td className="td"><span className={`badge ${m.isActive ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'}`}>{m.isActive ? 'Active' : 'Deactivated'}</span></td>
              <td className="td text-right">
                <button disabled={busyId === m._id} onClick={() => toggle(m)} className={`btn-sm ${m.isActive ? 'btn-danger' : 'btn-primary'}`}>{m.isActive ? 'Deactivate' : 'Activate'}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}