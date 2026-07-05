import React from 'react';

export default function Sidebar({ departments, current, onSelect }) {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <h1>⚡ PGPL</h1>
        <p>Patel Greentech Private Limited<br />Task Management System</p>
      </div>

      <button
        className={`nav-item ${current === 'dashboard' ? 'active' : ''}`}
        onClick={() => onSelect('dashboard')}
      >
        <span className="nav-item__label">📊 <span>Master Dashboard</span></span>
      </button>

      <div className="sidebar__section">Departments</div>
      {departments.map((d) => (
        <button
          key={d.name}
          className={`nav-item ${current === d.name ? 'active' : ''}`}
          onClick={() => onSelect(d.name)}
        >
          <span className="nav-item__label"><span>{d.name}</span></span>
          <span className="nav-badge">{d.total}</span>
        </button>
      ))}

      <div className="sidebar__footer">
        Renewable Energy · Enterprise TMS<br />© {new Date().getFullYear()} PGPL
      </div>
    </aside>
  );
}
