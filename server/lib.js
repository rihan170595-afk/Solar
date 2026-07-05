// Shared constants and helpers for the API layer.

export const STATUSES = ['Not Started', 'In Progress', 'On Hold', 'Blocked', 'Completed', 'Delayed'];
export const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];

export const TASK_COLUMNS = [
  'task_code', 'department', 'employee', 'manager', 'description', 'priority',
  'start_date', 'due_date', 'status', 'percent_complete', 'project_ref', 'dependency', 'remarks',
];

// Statuses that count as "closed" / not open work.
export const DONE_STATUSES = new Set(['Completed']);
export const AT_RISK_STATUSES = new Set(['Delayed', 'Blocked']);

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// Validate & normalise an incoming task payload. Returns { value } or { errors }.
export function validateTask(body, { partial = false } = {}) {
  const errors = [];
  const out = {};

  const str = (v) => (v == null ? '' : String(v).trim());

  const has = (k) => Object.prototype.hasOwnProperty.call(body, k);

  if (!partial || has('department')) {
    const v = str(body.department);
    if (!v) errors.push('department is required');
    out.department = v;
  }
  if (!partial || has('employee')) {
    const v = str(body.employee);
    if (!v) errors.push('employee is required');
    out.employee = v;
  }
  if (!partial || has('description')) {
    const v = str(body.description);
    if (!v) errors.push('description is required');
    out.description = v;
  }
  if (!partial || has('priority')) {
    const v = str(body.priority) || 'Medium';
    if (!PRIORITIES.includes(v)) errors.push(`priority must be one of ${PRIORITIES.join(', ')}`);
    out.priority = v;
  }
  if (!partial || has('status')) {
    const v = str(body.status) || 'Not Started';
    if (!STATUSES.includes(v)) errors.push(`status must be one of ${STATUSES.join(', ')}`);
    out.status = v;
  }
  if (!partial || has('percent_complete')) {
    let v = body.percent_complete;
    v = v === '' || v == null ? 0 : Number(v);
    if (!Number.isFinite(v) || v < 0 || v > 100) errors.push('percent_complete must be 0–100');
    else out.percent_complete = Math.round(v);
  }
  for (const [key, val] of Object.entries({
    start_date: body.start_date, due_date: body.due_date,
  })) {
    if (!partial || has(key)) {
      const v = str(val);
      if (v && !ISO_DATE.test(v)) errors.push(`${key} must be YYYY-MM-DD`);
      out[key] = v || null;
    }
  }
  for (const key of ['task_code', 'manager', 'project_ref', 'dependency', 'remarks']) {
    if (!partial || has(key)) out[key] = str(body[key]);
  }

  if (errors.length) return { errors };
  return { value: out };
}

// Attach derived fields (overdue) to a task row for the client.
export function decorateTask(t, today = new Date().toISOString().slice(0, 10)) {
  const overdue = !!(t.due_date && t.due_date < today && !DONE_STATUSES.has(t.status));
  return { ...t, overdue };
}
