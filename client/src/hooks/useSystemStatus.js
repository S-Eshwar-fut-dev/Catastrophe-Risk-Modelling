import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

export default function useSystemStatus() {
  const [status, setStatus] = useState({
    pipeline: 'healthy',
    lastGisRefresh: new Date().toISOString(),
    lastWeatherSync: new Date().toISOString(),
  });

  const refresh = useCallback(async () => {
    try {
      const health = await api.health();
      setStatus({
        pipeline: health.status === 'healthy' ? 'healthy' : 'degraded',
        lastGisRefresh: new Date().toISOString(),
        lastWeatherSync: new Date().toISOString(),
        agentMode: health.agentMode,
        uptime: health.uptime,
      });
    } catch {
      setStatus((prev) => ({ ...prev, pipeline: 'degraded' }));
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 30000);
    return () => clearInterval(interval);
  }, [refresh]);

  return status;
}
