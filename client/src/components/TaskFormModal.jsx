import React, { useState } from 'react';

const EMPTY = {
  task_code: '', department: '', employee: '', manager: '', description: '',
  priority: 'Medium', status: 'Not Started', percent_complete: 0,
  start_date: '', due_date: '', project_ref: '', dependency: '', remarks: '',
};

export default function TaskFormModal({ task, departments, meta, defaultDepartment, onSave, onClose }) {
  const [form, setForm] = useState(() => {
    const base = task ? { ...EMPTY, ...task } : { ...EMPTY, department: defaultDepartment || '' };
    return {
      ...base,
      start_date: base.start_date || '',
      due_date: base.due_date || '',
      percent_complete: base.percent_complete ?? 0,
    };
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => {
    const val = e.target.type === 'number' ? e.target.value : e.target.value;
    setForm((f) => ({ ...f, [key]: val }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.department) return setError('Please select a department.');
    if (!form.employee.trim()) return setError('Employee name is required.');
    if (!form.description.trim()) return setError('Task description is required.');
    const pct = Number(form.percent_complete);
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) return setError('% Complete must be between 0 and 100.');

    setSaving(true);
    try {
      await onSave({
        ...form,
        percent_complete: Math.round(pct),
        start_date: form.start_date || null,
        due_date: form.due_date || null,
      });
    } catch (err) {
      setError(err.message || 'Failed to save task.');
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal__head">
          <h3>{task ? `Edit Task ${task.task_code || ''}` : 'Add New Task'}</h3>
          <button className="modal__close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <form onSubmit={submit}>
          <div className="modal__body">
            {error && <div className="form-error">{error}</div>}
            <div className="form-grid">
              <div className="field">
                <label>Department <span className="req">*</span></label>
                <select value={form.department} onChange={set('department')}>
                  <option value="">Select department…</option>
                  {departments.map((d) => (
                    <option key={d.name} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Task ID</label>
                <input type="text" value={form.task_code} onChange={set('task_code')} placeholder="e.g. EPM-010" />
              </div>
              <div className="field">
                <label>Employee <span className="req">*</span></label>
                <input type="text" value={form.employee} onChange={set('employee')} placeholder="Assignee name" />
              </div>
              <div className="field">
                <label>Reporting Manager / HOD</label>
                <input type="text" value={form.manager} onChange={set('manager')} placeholder="Manager name" />
              </div>
              <div className="field full">
                <label>Task Description <span className="req">*</span></label>
                <textarea rows={3} value={form.description} onChange={set('description')} placeholder="Describe the task…" />
              </div>
              <div className="field">
                <label>Priority</label>
                <select value={form.priority} onChange={set('priority')}>
                  {meta.priorities.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Status</label>
                <select value={form.status} onChange={set('status')}>
                  {meta.statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Start Date</label>
                <input type="date" value={form.start_date} onChange={set('start_date')} />
              </div>
              <div className="field">
                <label>Due Date</label>
                <input type="date" value={form.due_date} onChange={set('due_date')} />
              </div>
              <div className="field">
                <label>% Complete</label>
                <input type="number" min="0" max="100" value={form.percent_complete} onChange={set('percent_complete')} />
              </div>
              <div className="field">
                <label>Project / Site Reference</label>
                <input type="text" value={form.project_ref} onChange={set('project_ref')} />
              </div>
              <div className="field full">
                <label>Dependency / Blocked By</label>
                <input type="text" value={form.dependency} onChange={set('dependency')} />
              </div>
              <div className="field full">
                <label>Remarks</label>
                <input type="text" value={form.remarks} onChange={set('remarks')} />
              </div>
            </div>
          </div>
          <div className="modal__foot">
            <button type="button" className="btn" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving…' : task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
