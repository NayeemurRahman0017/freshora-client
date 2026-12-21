import { useCallback, useEffect, useState } from 'react';
import { api, errMsg } from '../lib/api';

/** Small data-fetching hook with loading / error state and manual reload. */
export function useFetch<T>(url: string | null, params?: Record<string, unknown>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const key = JSON.stringify(params ?? {});

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    api
      .get<T>(url, { params: JSON.parse(key) })
      .then((r: { data: T }) => {
        if (cancelled) return;
        setLoading(true);
        setError(null);
        setData(r.data);
      })
      .catch((e: unknown) => !cancelled && setError(errMsg(e)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [url, key, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, reload, setData };
}