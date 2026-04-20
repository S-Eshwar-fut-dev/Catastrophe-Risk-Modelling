import { useState, useCallback } from 'react';
import { api } from '../services/api';

export default function useAgentQuery() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const query = useCallback(async (prompt, context = {}) => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.agent.query(prompt, context);
      setData(result);
      return result;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, query, reset };
}
