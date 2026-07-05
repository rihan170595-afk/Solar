import React from 'react';
import { StatusChip, PriorityChip, Progress, fmtDate } from '../ui.jsx';

export default function TaskTable({ tasks, onEdit, onDelete }) {
  if (!tasks.length) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">📋</div>
        <p>No tasks match the current filters.</p>
      </div>
    );
  }
  return (
    <div className="table-wrap">
      <table className="tasks">
        <thead>
          <tr>
            <th>Task ID</th>
            <th>Employee</th>
            <th>Description</th>
            <th>Priority</th>
            <th>Due Date</th>
            <th>Status</th>
            <th>% Complete</th>
            <th>Project / Site</th>
            <th>Dependency</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id} className={t.overdue ? 'overdue' : ''}>
              <td className="td-code">{t.task_code || `#${t.id}`}</td>
              <td>
                {t.employee}
                <div className="muted-cell" style={{ fontSize: 11 }}>{t.manager}</div>
              </td>
              <td className="td-desc">
                {t.description}
                {t.remarks && (
                  <div className="muted-cell" style={{ fontSize: 11, marginTop: 3 }}>
                    📝 {t.remarks}
                  </div>
                )}
              </td>
              <td><PriorityChip priority={t.priority} /></td>
              <td className="muted-cell" style={{ whiteSpace: 'nowrap' }}>
                {fmtDate(t.due_date)}
                {t.overdue && <span className="chip chip--overdue">OVERDUE</span>}
              </td>
              <td><StatusChip status={t.status} /></td>
              <td><Progress value={t.percent_complete} /></td>
              <td className="muted-cell">{t.project_ref || '—'}</td>
              <td className="muted-cell">{t.dependency || '—'}</td>
              <td>
                <div className="row-actions">
                  <button className="icon-btn" title="Edit" onClick={() => onEdit(t)}>✏️</button>
                  <button className="icon-btn icon-btn--danger" title="Delete" onClick={() => onDelete(t)}>🗑️</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
