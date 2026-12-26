import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import Logo from './Logo';
import { errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { Role, User } from '../types';

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-linear-to-br from-brand-900 via-brand-800 to-brand-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -bottom-24 -right-24 size-96 rounded-full bg-sun-400/20 blur-3xl" />
        <Logo light />
        <div>
          <p className="text-6xl">🥬 🍅 🥛</p>
          <h2 className="mt-6 max-w-md text-4xl font-bold leading-tight">Fresh groceries, one basket away.</h2>
          <p className="mt-4 max-w-md text-brand-100">Shop from trusted local stores, pay your way and track every order to your door.</p>
        </div>
        <p className="text-sm text-brand-200">© {new Date().getFullYear()} Freshora. All rights reserved.</p>
      </div>

      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-3xl font-bold text-brand-900 dark:text-brand-100">{title}</h1>
          <p className="mb-8 mt-2 text-stone-600 dark:text-neutral-400">{subtitle}</p>
          {children}
        </motion.div>
      </div>
    </div>
  );
}

export function GoogleButton({ role, onDone }: { role?: Role; onDone: (u: User) => void }) {
  const { loginWithGoogle } = useAuth();
  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID)
    return <p className="rounded-xl bg-stone-100 dark:bg-neutral-800 p-3 text-center text-xs text-stone-500 dark:text-neutral-400">Google sign-in is not configured (set VITE_GOOGLE_CLIENT_ID).</p>;
  return (
    <div className="flex justify-center">
      <GoogleLogin
        width="360"
        text="continue_with"
        onSuccess={async (res) => {
          try {
            if (!res.credential) throw new Error('missing credential');
            const u = await loginWithGoogle(res.credential, role);
            toast.success(`Welcome, ${u.name}!`);
            onDone(u);
          } catch (e) {
            toast.error(errMsg(e, 'Google sign-in failed'));
          }
        }}
        onError={() => toast.error('Google sign-in failed')}
      />
    </div>
  );
}

export const Divider = () => (
  <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-stone-400 dark:text-neutral-500">
    <span className="h-px flex-1 bg-stone-300 dark:bg-neutral-700" /> or <span className="h-px flex-1 bg-stone-300 dark:bg-neutral-700" />
  </div>
);