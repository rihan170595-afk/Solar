// Thin fetch wrapper around the PGPL API.
const BASE = '/api';

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body.errors) msg = body.errors.join(', ');
      else if (body.error) msg = body.error;
    } catch { /* ignore */ }
    throw new Error(msg);
  }
  if (res.status === 204) return null;
  return res.json();
}

const qs = (params = {}) => {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v != null && v !== '' && v !== '(All)')
  );
  const s = new URLSearchParams(clean).toString();
  return s ? `?${s}` : '';
};

export const api = {
  departments: () => req('/departments'),
  employees: (department) => req(`/employees${qs({ department })}`),
  meta: () => req('/meta'),
  tasks: (filters) => req(`/tasks${qs(filters)}`),
  stats: (filters) => req(`/stats${qs(filters)}`),
  createTask: (data) => req('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (id, data) => req(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTask: (id) => req(`/tasks/${id}`, { method: 'DELETE' }),
  exportUrl: (filters) => `${BASE}/export${qs(filters)}`,
};
