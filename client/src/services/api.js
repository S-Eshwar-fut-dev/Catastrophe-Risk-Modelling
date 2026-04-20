const BASE_URL = '/api';

async function request(endpoint, options = {}) {
  const { method = 'GET', body, headers = {} } = options;
  const config = {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
  };
  if (body && !(body instanceof FormData)) {
    config.body = JSON.stringify(body);
  }
  if (body instanceof FormData) {
    delete config.headers['Content-Type'];
    config.body = body;
  }
  const res = await fetch(`${BASE_URL}${endpoint}`, config);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  health: () => request('/health'),
  agent: {
    query: (prompt, context = {}) => request('/agent/query', { method: 'POST', body: { prompt, context } }),
  },
  metrics: {
    dashboard: () => request('/metrics/dashboard'),
  },
  gis: {
    assets: (region) => request(`/gis/assets${region ? `?region=${region}` : ''}`),
    regions: () => request('/gis/regions'),
  },
  weather: {
    current: () => request('/weather/current'),
    forecast: (hours) => request(`/weather/forecast?hours=${hours}`),
  },
  simulation: {
    run: (params) => request('/simulation/run', { method: 'POST', body: params }),
  },
  context: {
    upload: (formData) => request('/context/upload', { method: 'POST', body: formData }),
    stats: () => request('/context/stats'),
    refresh: () => request('/context/refresh', { method: 'POST' }),
  },
  reports: {
    generate: (startDate, endDate) => request(`/reports/generate?startDate=${startDate}&endDate=${endDate}`),
  },
};
