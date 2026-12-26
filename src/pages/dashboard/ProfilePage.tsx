import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { Avatar, Spinner } from '../../components/ui';
import { api, errMsg } from '../../lib/api';
import { fmtDate } from '../../lib/utils';

/** Shared profile page for all three roles */
export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name ?? '',
    photoURL: user?.photoURL ?? '',
    phone: user?.phone ?? '',
    address: user?.address ?? '',
  });
  const [busy, setBusy] = useState(false);
  if (!user) return null;
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.put('/auth/me', form);
      await refreshUser();
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="card flex flex-col items-center p-8 text-center">
        <Avatar name={form.name || user.name} src={form.photoURL} size="size-28 text-3xl" />
        <h2 className="mt-4 font-sans text-xl font-bold text-brand-900 dark:text-brand-100">{user.name}</h2>
        <p className="text-sm text-stone-500 dark:text-neutral-400">{user.email}</p>
        <span className="badge mt-3 bg-brand-100 capitalize text-brand-800 dark:bg-brand-900/60 dark:text-brand-100">{user.role}</span>
        <p className="mt-4 text-xs text-stone-500 dark:text-neutral-400">Member since {fmtDate(user.createdAt)}</p>
      </div>

      <form onSubmit={submit} className="card space-y-4 p-6 lg:col-span-2">
        <h2 className="font-sans text-lg font-bold text-brand-900 dark:text-brand-100">Personal information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="pn">Name</label><input id="pn" required className="input" value={form.name} onChange={set('name')} /></div>
          <div><label className="label" htmlFor="pe">Email</label><input id="pe" disabled className="input bg-stone-100 dark:bg-neutral-800" value={user.email} /></div>
          <div><label className="label" htmlFor="pp">Phone</label><input id="pp" className="input" placeholder="01XXXXXXXXX" value={form.phone} onChange={set('phone')} /></div>
          <div><label className="label" htmlFor="pu">Photo URL</label><input id="pu" type="url" className="input" value={form.photoURL} onChange={set('photoURL')} /></div>
        </div>
        <div><label className="label" htmlFor="pa">Address</label><textarea id="pa" rows={3} className="input" value={form.address} onChange={set('address')} /></div>
        <button className="btn-primary" disabled={busy}>{busy && <Spinner />} Save changes</button>
      </form>
    </div>
  );
}