import React from 'react';

export function StatCard({ label, value, sub, variant }) {
  const cls = ['stat-card'];
  if (variant === 'accent') cls.push('stat-card--accent');
  if (variant === 'warn') cls.push('stat-card--warn');
  if (variant === 'danger') cls.push('stat-card--danger');
  return (
    <div className={cls.join(' ')}>
      <div className="stat-card__label">{label}</div>
      <div className="stat-card__value">{value}</div>
      {sub != null && <div className="stat-card__sub">{sub}</div>}
    </div>
  );
}

export default function StatCards({ items }) {
  return (
    <div className="stat-grid">
      {items.map((it) => (
        <StatCard key={it.label} {...it} />
      ))}
    </div>
  );
}
