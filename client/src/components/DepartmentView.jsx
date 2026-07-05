import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../api.js';
import StatCards from './StatCards.jsx';
import Filters from './Filters.jsx';
import TaskTable from './TaskTable.jsx';

const pct = (v) => `${Math.round((v || 0) * 100)}%`;

export default function DepartmentView({ department, meta, onAdd, onEdit, onExport, refreshKey, onDeleteTask, notify }) {
  const [filters, setFilters] = useState({});
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Reset filters when switching department
  useEffect(() => { setFilters({}); }, [department.name]);

  useEffect(() => {
    let alive = true;
    api.employees(department.name).then((e) => { if (alive) setEmployees(e); });
    return () => { alive = false; };
  }, [department.name, refreshKey]);

  const load = useCallback(() => {
    let alive = true;
    setLoading(true);
    const f = { ...filters, department: department.name };
    Promise.all([api.tasks(f), api.stats(f)]).then(([t, s]) => {
      if (alive) { setTasks(t); setStats(s); setLoading(false); }
    });
    return () => { alive = false; };
  }, [filters, department.name]);

  useEffect(() => load(), [load, refreshKey]);

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete task "${task.task_code || task.description.slice(0, 40)}"?`)) return;
    try {
      await api.deleteTask(task.id);
      notify('Task deleted');
      onDeleteTask();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const exportFilters = { ...filters, department: department.name };

  return (
    <div className="content">
      <div className="page-head">
        <div>
          <h2>{department.name}</h2>
          <p className="subtitle">
            {department.function || '—'} &nbsp;·&nbsp; Reporting Manager / HOD: <strong>{department.hod || '—'}</strong>
          </p>
        </div>
        <div className="page-head__actions">
          <button className="btn" onClick={() => onExport(exportFilters)}>⬇️ Download Excel</button>
          <button className="btn btn--primary" onClick={() => onAdd(department.name)}>+ Add Task</button>
        </div>
      </div>

      {stats && (
        <StatCards items={[
          { label: 'Total Tasks', value: stats.total, variant: 'accent' },
          { label: 'Completed', value: stats.completed, sub: `${pct(stats.completionRate)} completion` },
          { label: 'In Progress', value: stats.inProgress },
          { label: 'Open', value: stats.open },
          { label: 'Overdue', value: stats.overdue, variant: stats.overdue ? 'danger' : undefined },
          { label: 'Avg % Complete', value: pct(stats.avgComplete / 100) },
        ]} />
      )}

      <Filters filters={filters} setFilters={setFilters} employees={employees} meta={meta} />

      <div className="panel">
        <div className="panel__head">
          <span>Task Register</span>
          <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>
            {tasks.length} task{tasks.length === 1 ? '' : 's'}
          </span>
        </div>
        {loading ? (
          <div className="loading">Loading tasks…</div>
        ) : (
          <TaskTable tasks={tasks} onEdit={onEdit} onDelete={handleDelete} />
        )}
      </div>
    </div>
  );
}
