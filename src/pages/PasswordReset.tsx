import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthShell } from '../components/AuthShell';
import { Spinner } from '../components/ui';
import { authClient } from '../lib/auth-client';
import { errMsg } from '../lib/api';

function passwordErrors(password: string): string[] {
  const errors: string[] = [];
  if (password.length < 8) errors.push('Use at least 8 characters');
  if (!/[A-Z]/.test(password)) errors.push('Include an uppercase letter');
  if (!/[a-z]/.test(password)) errors.push('Include a lowercase letter');
  if (!/[0-9]/.test(password)) errors.push('Include a number');
  return errors;
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data, error } = await authClient.requestPasswordReset({ email });
      if (error) throw new Error(error.message || 'Could not send the reset link.');
      setSent(data?.message || 'If an account exists for that email, we sent a password reset link.');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Forgot password?" subtitle="Enter your email and we'll send you a reset link.">
      {sent ? (
        <div className="rounded-2xl bg-brand-50 p-5 text-sm text-brand-900 dark:bg-brand-900/40 dark:text-brand-100">
          <p className="font-semibold">{sent}</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <div>
            <label className="label" htmlFor="femail">Email</label>
            <input id="femail" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <button className="btn-primary w-full py-3" disabled={busy}>{busy && <Spinner />} Send reset link</button>
        </form>
      )}
      <p className="mt-8 text-center text-sm"><Link to="/login" className="font-bold text-brand-700 dark:text-brand-200 hover:underline">← Back to login</Link></p>
    </AuthShell>
  );
}

export function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const errs = passwordErrors(password);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (errs.length) return;
    if (!token) {
      toast.error('This reset link is invalid. Please request a new one.');
      return;
    }
    setBusy(true);
    try {
      const { error } = await authClient.resetPassword({ token, newPassword: password });
      if (error) throw new Error(error.message || 'Could not update the password.');
      toast.success('Password updated. Please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Set a new password" subtitle="Choose a strong password for your account.">
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="label" htmlFor="np">New password</label>
          <input id="np" type="password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          {password && errs.length > 0 && <ul className="mt-2 space-y-1 text-xs text-red-600 dark:text-red-400">{errs.map((m: string) => <li key={m}>• {m}</li>)}</ul>}
        </div>
        <button className="btn-primary w-full py-3" disabled={busy || errs.length > 0}>{busy && <Spinner />} Update password</button>
      </form>
    </AuthShell>
  );
}
