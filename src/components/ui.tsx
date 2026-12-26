import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaLeaf } from 'react-icons/fa6';
import { FiAlertTriangle } from 'react-icons/fi';

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-stone-200/80 dark:bg-neutral-700/80 ${className}`} />;
}

export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <Skeleton className="aspect-4/3 rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="card space-y-3 p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}

export function StatSkeletons({ count = 8 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-28" />
      ))}
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="fixed inset-0 z-100 grid place-items-center bg-cream dark:bg-neutral-950">
      <div className="flex flex-col items-center gap-4">
        <motion.span
          animate={{ scale: [1, 1.12, 1], rotate: [0, 6, -6, 0] }}
          transition={{ duration: 1.6, repeat: Infinity }}
          className="grid size-16 place-items-center rounded-2xl bg-brand-700 text-sun-400 shadow-lg"
        >
          <FaLeaf className="size-8" />
        </motion.span>
        <p className="font-display text-xl font-bold text-brand-900 dark:text-brand-100">Freshora</p>
        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-brand-100 dark:bg-brand-900/60">
          <motion.div
            className="h-full w-1/2 rounded-full bg-brand-600"
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </div>
    </div>
  );
}

export function Spinner({ className = 'size-4' }: { className?: string }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} aria-label="Loading" />;
}

export function EmptyState({
  icon = '🛒',
  title,
  message,
  action,
}: {
  icon?: string;
  title: string;
  message?: string;
  action?: { to: string; label: string };
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 grid size-20 place-items-center rounded-full bg-brand-50 dark:bg-brand-900/40 text-4xl">{icon}</div>
      <h3 className="text-xl font-bold text-brand-900 dark:text-brand-100">{title}</h3>
      {message && <p className="mt-2 max-w-md text-sm text-stone-600 dark:text-neutral-400">{message}</p>}
      {action && (
        <Link to={action.to} className="btn-primary mt-6">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      <FiAlertTriangle className="mb-3 size-10 text-red-500" />
      <h3 className="text-lg font-bold text-brand-900 dark:text-brand-100">We couldn't load this</h3>
      <p className="mt-1 max-w-md text-sm text-stone-600 dark:text-neutral-400">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-outline mt-5">
          Try again
        </button>
      )}
    </div>
  );
}

/** Fade/slide in when scrolled into view */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <Reveal className="mb-10 text-center">
      {eyebrow && <p className="mb-2 text-sm font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">{eyebrow}</p>}
      <h2 className="section-title">{title}</h2>
      {subtitle && <p className="section-sub">{subtitle}</p>}
    </Reveal>
  );
}

export function StatCard({
  label,
  value,
  icon,
  tone = 'green',
}: {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  tone?: 'green' | 'amber' | 'red' | 'blue' | 'violet';
}) {
  const tones = {
    green: 'bg-brand-100 dark:bg-brand-900/60 text-brand-700 dark:text-brand-200',
    amber: 'bg-amber-100 text-amber-700',
    red: 'bg-red-100 text-red-700',
    blue: 'bg-sky-100 text-sky-700',
    violet: 'bg-violet-100 text-violet-700',
  };
  return (
    <motion.div whileHover={{ y: -3 }} className="card flex items-center gap-4 p-5">
      <span className={`grid size-12 shrink-0 place-items-center rounded-xl text-xl ${tones[tone]}`}>{icon}</span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-stone-500 dark:text-neutral-400">{label}</p>
        <p className="truncate text-2xl font-bold text-brand-900 dark:text-brand-100">{value}</p>
      </div>
    </motion.div>
  );
}

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null;
  const nums: (number | '…')[] = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) nums.push(p);
    else if (nums[nums.length - 1] !== '…') nums.push('…');
  }
  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      <button className="btn-outline btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      {nums.map((n, i) =>
        n === '…' ? (
          <span key={`d${i}`} className="px-1 text-stone-400 dark:text-neutral-500">
            …
          </span>
        ) : (
          <button
            key={n}
            onClick={() => onChange(n)}
            aria-current={n === page ? 'page' : undefined}
            className={`btn btn-sm min-w-9 ${n === page ? 'bg-brand-700 text-white' : 'border border-stone-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:bg-brand-50 dark:hover:bg-neutral-800'}`}
          >
            {n}
          </button>
        )
      )}
      <button className="btn-outline btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}

export function Avatar({ name, src, size = 'size-9' }: { name: string; src?: string; size?: string }) {
  return src ? (
    <img src={src} alt={name} className={`${size} rounded-full object-cover`} referrerPolicy="no-referrer" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} />
  ) : (
    <span className={`${size} grid place-items-center rounded-full bg-brand-700 text-sm font-bold text-white`}>{name.charAt(0).toUpperCase()}</span>
  );
}