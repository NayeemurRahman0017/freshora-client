import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff, FiShoppingBag, FiUser } from 'react-icons/fi';
import { AuthShell, Divider, GoogleButton } from '../components/AuthShell';
import { Spinner } from '../components/ui';
import { dashboardPath, useAuth } from '../context/AuthContext';
import { errMsg } from '../lib/api';
import type { Role } from '../types';

function passwordErrors(pw: string): string[] {
  const errs: string[] = [];
  if (!/[A-Z]/.test(pw)) errs.push('Must contain at least one uppercase letter');
  if (!/[a-z]/.test(pw)) errs.push('Must contain at least one lowercase letter');
  if (pw.length < 6) errs.push('Must be at least 6 characters long');
  return errs;
}

export default function Register() {
  const navigate = useNavigate();
  const { register, logout } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', photoURL: '', password: '' });
  const [role, setRole] = useState<Extract<Role, 'customer' | 'manager'>>('customer');
  const [show, setShow] = useState(false);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const pwErrs = passwordErrors(form.password);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (pwErrs.length) return; // prevent registration if password invalid
    setBusy(true);
    try {
      await register({ ...form, role });
      logout();
      toast.success('Registration successful! Please log in.');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(errMsg(err, 'Registration failed'));
    } finally {
      setBusy(false);
    }
  };

  const roleOpts = [
    { v: 'customer' as const, label: 'Normal User', icon: <FiUser />, d: 'Shop and order groceries' },
    { v: 'manager' as const, label: 'Store Manager', icon: <FiShoppingBag />, d: 'Sell products from your store' },
  ];

  return (
    <AuthShell title="Create your account" subtitle="Join Freshora to shop smarter or sell your groceries.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="name">Name</label>
          <input id="name" required className="input" placeholder="Your full name" value={form.name} onChange={set('name')} />
        </div>
        <div>
          <label className="label" htmlFor="remail">Email</label>
          <input id="remail" type="email" required className="input" placeholder="you@example.com" value={form.email} onChange={set('email')} />
        </div>
        <div>
          <label className="label" htmlFor="photo">Photo URL <span className="font-normal text-stone-400 dark:text-neutral-500">optional</span></label>
          <input id="photo" type="url" className="input" placeholder="https://…/your-photo.jpg" value={form.photoURL} onChange={set('photoURL')} aria-describedby="photo-hint" />
          <p id="photo-hint" className="mt-1 text-xs text-stone-400 dark:text-neutral-500">Leave this blank to use a default avatar.</p>
        </div>
        <div>
          <label className="label" htmlFor="rpassword">Password</label>
          <div className="relative">
            <input id="rpassword" type={show ? 'text' : 'password'} required className="input pr-11" placeholder="Create a password" value={form.password} onChange={(e) => { set('password')(e); setTouched(true); }} aria-invalid={touched && pwErrs.length > 0} />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 dark:text-neutral-400" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <FiEyeOff /> : <FiEye />}</button>
          </div>
          {touched && pwErrs.length > 0 && (
            <ul className="mt-2 space-y-1 text-xs text-red-600 dark:text-red-400" role="alert">{pwErrs.map((m) => <li key={m}>• {m}</li>)}</ul>
          )}
        </div>

        <fieldset>
          <legend className="label">I want to join as</legend>
          <div className="grid grid-cols-2 gap-3">
            {roleOpts.map((o) => (
              <label key={o.v} className={`cursor-pointer rounded-xl border-2 p-3 transition ${role === o.v ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/40' : 'border-stone-200 bg-white hover:border-brand-200 dark:border-neutral-800 dark:bg-neutral-900'}`}>
                <input type="radio" name="role" className="sr-only" checked={role === o.v} onChange={() => setRole(o.v)} />
                <span className="flex items-center gap-2 font-bold text-brand-900 dark:text-brand-100">{o.icon} {o.label}</span>
                <span className="mt-1 block text-xs text-stone-500 dark:text-neutral-400">{o.d}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <button className="btn-primary w-full py-3" disabled={busy}>{busy && <Spinner />} {busy ? 'Creating account…' : 'Register'}</button>
      </form>
      <Divider />
      <GoogleButton role={role} onDone={(u) => navigate(dashboardPath(u.role), { replace: true })} />
      <p className="mt-8 text-center text-sm text-stone-600 dark:text-neutral-400">
        Already have an account? <Link to="/login" className="font-bold text-brand-700 dark:text-brand-200 hover:underline">Login</Link>
      </p>
    </AuthShell>
  );
}