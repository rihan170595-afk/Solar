import React from 'react';

function Select({ label, value, onChange, options, allLabel = '(All)' }) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="(All)">{allLabel}</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

export default function Filters({ filters, setFilters, employees, meta, showEmployee = true }) {
  const update = (key) => (val) => setFilters((f) => ({ ...f, [key]: val }));
  return (
    <div className="filters">
      {showEmployee && (
        <Select label="Employee" value={filters.employee || '(All)'}
          onChange={update('employee')} options={employees} />
      )}
      <Select label="Status" value={filters.status || '(All)'}
        onChange={update('status')} options={meta.statuses} />
      <Select label="Priority" value={filters.priority || '(All)'}
        onChange={update('priority')} options={meta.priorities} />
      <div className="field">
        <label>Search</label>
        <input
          type="text"
          placeholder="Search tasks…"
          value={filters.search || ''}
          onChange={(e) => update('search')(e.target.value)}
        />
      </div>
    </div>
  );
}
