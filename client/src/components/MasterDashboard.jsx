import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid,
} from 'recharts';
import { api } from '../api.js';
import StatCards from './StatCards.jsx';
import { HealthBadge, STATUS_COLORS, PRIORITY_COLORS, fmtDate } from '../ui.jsx';

const pct = (v) => `${Math.round((v || 0) * 100)}%`;

export default function MasterDashboard({ departments, employees, meta, onExport, onEmployeeFilter }) {
  const [deptFilter, setDeptFilter] = useState('(All)');
  const [empFilter, setEmpFilter] = useState('(All)');
  const [stats, setStats] = useState(null);
  const [empOptions, setEmpOptions] = useState(employees);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const filters = { department: deptFilter, employee: empFilter };
    api.stats(filters).then((s) => { if (alive) { setStats(s); setLoading(false); } });
    return () => { alive = false; };
  }, [deptFilter, empFilter]);

  useEffect(() => {
    let alive = true;
    api.employees(deptFilter === '(All)' ? undefined : deptFilter).then((e) => {
      if (alive) { setEmpOptions(e); if (!e.includes(empFilter)) setEmpFilter('(All)'); }
    });
    return () => { alive = false; };
  }, [deptFilter]);

  const exportFilters = { department: deptFilter === '(All)' ? 'all' : deptFilter, employee: empFilter };

  return (
    <div className="content">
      <div className="page-head">
        <div>
          <h2>Portfolio Command Center</h2>
          <p className="subtitle">
            Company-wide task portfolio rollup across all departments
            {stats && <> · Reporting date {fmtDate(stats.reportingDate)}</>}
          </p>
        </div>
        <div className="page-head__actions">
          <button className="btn btn--primary" onClick={() => onExport(exportFilters)}>
            ⬇️ Download Excel {deptFilter === '(All)' ? '(All Departments)' : `(${deptFilter})`}
          </button>
        </div>
      </div>

      <div className="filters">
        <div className="field">
          <label>Department</label>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
            <option value="(All)">(All)</option>
            {departments.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Employee</label>
          <select value={empFilter} onChange={(e) => setEmpFilter(e.target.value)}>
            <option value="(All)">(All)</option>
            {empOptions.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
      </div>

      {loading || !stats ? (
        <div className="loading">Loading portfolio…</div>
      ) : (
        <>
          <StatCards items={[
            { label: 'Total Tasks', value: stats.total, variant: 'accent' },
            { label: 'Completed', value: stats.completed, sub: `${pct(stats.completionRate)} completion rate` },
            { label: 'In Progress', value: stats.inProgress },
            { label: 'Open (Not Done)', value: stats.open },
            { label: 'Overdue', value: stats.overdue, variant: stats.overdue ? 'danger' : undefined },
            { label: 'At Risk (Del+Blk)', value: stats.atRisk, variant: stats.atRisk ? 'warn' : undefined },
            { label: 'Avg % Complete', value: pct(stats.avgComplete / 100) },
            { label: 'High/Critical Open', value: stats.highCriticalOpen },
          ]} />

          <div className="panel">
            <div className="panel__head">
              <span>Portfolio Health</span>
              <HealthBadge health={stats.health} />
            </div>
          </div>

          <div className="panel-grid">
            <div className="panel">
              <div className="panel__head">Status Distribution</div>
              <div className="panel__body">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={stats.statusBreakdown} margin={{ top: 4, right: 8, bottom: 4, left: -18 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef1f4" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={50} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip cursor={{ fill: 'rgba(27,122,67,0.06)' }} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {stats.statusBreakdown.map((d) => (
                        <Cell key={d.label} fill={STATUS_COLORS[d.label] || '#607d8b'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="panel">
              <div className="panel__head">Priority Distribution</div>
              <div className="panel__body">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={stats.priorityBreakdown} margin={{ top: 4, right: 8, bottom: 4, left: -18 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef1f4" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip cursor={{ fill: 'rgba(27,122,67,0.06)' }} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {stats.priorityBreakdown.map((d) => (
                        <Cell key={d.label} fill={PRIORITY_COLORS[d.label] || '#607d8b'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel__head">Department Performance</div>
            <div className="panel__body table-wrap">
              <table className="tasks">
                <thead>
                  <tr>
                    <th>Department</th><th>Total</th><th>Completed</th><th>Open</th>
                    <th>Overdue</th><th>Completion %</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.departmentPerformance.map((d) => (
                    <tr key={d.department}>
                      <td className="td-code">{d.department}</td>
                      <td>{d.total}</td>
                      <td>{d.completed}</td>
                      <td>{d.open}</td>
                      <td>{d.overdue}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="perf-bar">
                            <div className="perf-bar__fill" style={{ width: pct(d.completionRate) }} />
                          </div>
                          <span style={{ fontSize: 12, color: 'var(--muted)' }}>{pct(d.completionRate)}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!stats.departmentPerformance.length && (
                    <tr><td colSpan={6} className="muted-cell">No tasks for the current filters.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
