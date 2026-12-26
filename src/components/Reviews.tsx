import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { FiStar } from 'react-icons/fi';
import { useFetch } from '../hooks/useFetch';
import { api, errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { EmptyState, ErrorState, Skeleton, Spinner } from './ui';
import { fmtDate } from '../lib/utils';
import type { Review } from '../types';

interface Payload {
  reviews: Review[];
  average: number;
  count: number;
}

function Stars({ value, className = '' }: { value: number; className?: string }) {
  return (
    <span className={`flex text-sun-500 ${className}`} aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <FiStar key={i} className={i < Math.round(value) ? 'fill-current' : 'opacity-30'} />
      ))}
    </span>
  );
}

/** Product review list + average, with a form for customers who bought the item. */
export default function Reviews({ productId }: { productId: string }) {
  const { user, loading: authLoading } = useAuth();
  const { data, loading, error, reload } = useFetch<Payload>(`/reviews/product/${productId}`);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  const canReview = !authLoading && user?.role === 'customer';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return toast.error('Please write a short review');
    setBusy(true);
    try {
      await api.post('/reviews', { productId, rating, comment });
      setComment('');
      setRating(5);
      toast.success('Thanks for your review!');
      reload();
    } catch (err) {
      toast.error(errMsg(err, 'Could not save your review'));
    } finally {
      setBusy(false);
    }
  };

  const reviews = data?.reviews ?? [];
  const average = data?.average ?? 0;
  const count = data?.count ?? 0;

  return (
    <section className="mt-12 border-t border-stone-200 dark:border-neutral-800 pt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-sans text-xl font-bold text-brand-900 dark:text-brand-100">Customer reviews</h2>
        <p className="flex items-center gap-2 text-sm text-stone-500 dark:text-neutral-400">
          {count > 0 ? (
            <>
              <Stars value={average} />
              <b className="text-brand-900 dark:text-brand-100">{average.toFixed(1)}</b>
              out of 5 · {count} review{count > 1 ? 's' : ''}
            </>
          ) : (
            'No reviews yet'
          )}
        </p>
      </div>

      <div className="mt-5">
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : loading ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <EmptyState
            icon="⭐"
            title="No reviews yet"
            message="Reviews can only be written by customers who have received this product."
          />
        ) : (
          <ul className="space-y-4">
            {reviews.map((r) => (
              <li key={r._id} className="card p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-700 text-sm font-bold text-white">
                    {(r.customerName || '?').charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-brand-900 dark:text-brand-100">{r.customerName}</p>
                    <p className="text-xs text-stone-500 dark:text-neutral-400">{fmtDate(r.createdAt)}</p>
                  </div>
                  <Stars value={r.rating} className="ml-auto" />
                </div>
                <p className="mt-3 leading-relaxed text-stone-700 dark:text-neutral-300">{r.comment}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {canReview ? (
        <form onSubmit={submit} className="card mt-6 space-y-3 p-5">
          <h3 className="font-sans text-sm font-bold uppercase tracking-wide text-stone-500 dark:text-neutral-400">Write a review</h3>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} star${n > 1 ? 's' : ''}`}
                className={`p-1 text-xl transition ${n <= rating ? 'text-sun-500' : 'text-stone-300 hover:text-sun-300'}`}
              >
                <FiStar className={n <= rating ? 'fill-current' : ''} />
              </button>
            ))}
            <span className="ml-2 text-sm font-bold text-brand-900 dark:text-brand-100">{rating}/5</span>
          </div>
          <textarea
            className="input min-h-24"
            maxLength={600}
            placeholder="How was the product and the delivery?"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <div className="flex items-center gap-3">
            <button className="btn-primary btn-sm" disabled={busy || !comment.trim()}>
              {busy && <Spinner />} Submit review
            </button>
            <span className="text-xs text-stone-400 dark:text-neutral-500">{comment.length}/600</span>
          </div>
        </form>
      ) : (
        !authLoading && (
          <p className="mt-6 rounded-xl bg-stone-50 dark:bg-neutral-900 p-4 text-sm text-stone-500 dark:text-neutral-400">
            Only logged-in customers who have bought this product can leave a review.
          </p>
        )
      )}
    </section>
  );
}
