// Shared presentational helpers: color maps, chips, progress bars.
import React from 'react';

export const STATUS_COLORS = {
  'Not Started': '#607d8b',
  'In Progress': '#1976d2',
  'On Hold': '#f59e0b',
  'Blocked': '#e53935',
  'Completed': '#2e7d32',
  'Delayed': '#d84315',
};

export const PRIORITY_COLORS = {
  Critical: '#c62828',
  High: '#ef6c00',
  Medium: '#1565c0',
  Low: '#607d8b',
};

export function StatusChip({ status }) {
  return (
    <span className="chip" style={{ background: STATUS_COLORS[status] || '#607d8b' }}>
      {status}
    </span>
  );
}

export function PriorityChip({ priority }) {
  return (
    <span className="chip" style={{ background: PRIORITY_COLORS[priority] || '#607d8b' }}>
      {priority}
    </span>
  );
}

export function Progress({ value }) {
  const v = Math.max(0, Math.min(100, value || 0));
  return (
    <div>
      <div className="progress">
        <div className="progress__fill" style={{ width: `${v}%` }} />
      </div>
      <div className="progress-label">{v}%</div>
    </div>
  );
}

export function HealthBadge({ health }) {
  const map = {
    Healthy: { bg: '#e6f4ea', color: '#1e7e34' },
    'At Risk': { bg: '#fff4e5', color: '#b26a00' },
    Critical: { bg: '#fdecec', color: '#c62828' },
  };
  const c = map[health] || map.Healthy;
  return (
    <span className="health" style={{ background: c.bg, color: c.color }}>
      {health}
    </span>
  );
}

export function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
