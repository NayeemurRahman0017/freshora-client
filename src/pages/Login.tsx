import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { AuthShell, Divider, GoogleButton } from '../components/AuthShell';
import { Spinner } from '../components/ui';
import { dashboardPath, useAuth } from '../context/AuthContext';
import { errMsg } from '../lib/api';
import type { User } from '../types';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const done = (u: User) => navigate(from && from !== '/login' ? from : dashboardPath(u.role), { replace: true });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(email.trim(), password);
      toast.success(`Welcome back, ${u.name}!`);
      done(u);
    } catch (err) {
      toast.error(errMsg(err, 'Login failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to continue shopping or manage your dashboard.">
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <div className="relative">
            <input id="password" type={show ? 'text' : 'password'} required autoComplete="current-password" className="input pr-11" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 dark:text-neutral-400" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <FiEyeOff /> : <FiEye />}</button>
          </div>
          <div className="mt-2 text-right"><Link to="/forgot-password" className="text-sm font-semibold text-brand-700 dark:text-brand-200 hover:underline">Forgot Password?</Link></div>
        </div>
        <button className="btn-primary w-full py-3" disabled={busy}>{busy && <Spinner />} {busy ? 'Logging in…' : 'Login'}</button>
      </form>
      <Divider />
      <GoogleButton onDone={done} />
      <p className="mt-8 text-center text-sm text-stone-600 dark:text-neutral-400">
        New to Freshora? <Link to="/register" className="font-bold text-brand-700 dark:text-brand-200 hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}