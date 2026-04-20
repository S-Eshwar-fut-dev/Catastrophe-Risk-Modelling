import { useState, useEffect, useRef, useCallback } from 'react';

export default function useAutoRefresh(fetchFn, intervalMs = 30000, enabled = true) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const intervalRef = useRef(null);
  const fetchRef = useRef(fetchFn);

  fetchRef.current = fetchFn;

  const refresh = useCallback(async () => {
    try {
      setLoading((prev) => prev === null ? true : prev);
      const result = await fetchRef.current();
      setData(result);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();

    if (enabled && intervalMs > 0) {
      intervalRef.current = setInterval(refresh, intervalMs);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [refresh, intervalMs, enabled]);

  return { data, loading, error, lastUpdated, refresh };
}
