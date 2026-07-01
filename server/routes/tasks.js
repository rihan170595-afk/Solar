import { Router } from 'express';
import db from '../db.js';
import { validateTask, decorateTask, TASK_COLUMNS } from '../lib.js';

const router = Router();

// Build a WHERE clause + params from query filters shared by list & export.
export function buildFilter(query = {}) {
  const clauses = [];
  const params = {};
  if (query.department && query.department !== 'all' && query.department !== '(All)') {
    clauses.push('department = @department');
    params.department = query.department;
  }
  if (query.employee && query.employee !== '(All)') {
    clauses.push('employee = @employee');
    params.employee = query.employee;
  }
  if (query.status && query.status !== '(All)') {
    clauses.push('status = @status');
    params.status = query.status;
  }
  if (query.priority && query.priority !== '(All)') {
    clauses.push('priority = @priority');
    params.priority = query.priority;
  }
  if (query.search) {
    clauses.push('(description LIKE @search OR task_code LIKE @search OR project_ref LIKE @search OR employee LIKE @search)');
    params.search = `%${query.search}%`;
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  return { where, params };
}

export function queryTasks(query = {}) {
  const { where, params } = buildFilter(query);
  const rows = db
    .prepare(`SELECT * FROM tasks ${where} ORDER BY department, task_code, id`)
    .all(params);
  return rows;
}

// GET /api/tasks — filtered list
router.get('/', (req, res) => {
  const rows = queryTasks(req.query).map((t) => decorateTask(t));
  res.json(rows);
});

// GET /api/tasks/:id
router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Task not found' });
  res.json(decorateTask(row));
});

// POST /api/tasks
router.post('/', (req, res) => {
  const { value, errors } = validateTask(req.body || {});
  if (errors) return res.status(400).json({ errors });

  const cols = TASK_COLUMNS;
  const placeholders = cols.map((c) => `@${c}`).join(', ');
  const info = db
    .prepare(`INSERT INTO tasks (${cols.join(', ')}) VALUES (${placeholders})`)
    .run(Object.fromEntries(cols.map((c) => [c, value[c] ?? (c === 'percent_complete' ? 0 : '')])));

  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(decorateTask(row));
});

// PUT /api/tasks/:id
router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Task not found' });

  const { value, errors } = validateTask(req.body || {}, { partial: true });
  if (errors) return res.status(400).json({ errors });

  const keys = Object.keys(value);
  if (keys.length) {
    const setClause = keys.map((k) => `${k} = @${k}`).join(', ');
    db.prepare(`UPDATE tasks SET ${setClause}, updated_at = datetime('now') WHERE id = @id`)
      .run({ ...value, id: req.params.id });
  }
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  res.json(decorateTask(row));
});

// DELETE /api/tasks/:id
router.delete('/:id', (req, res) => {
  const info = db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Task not found' });
  res.json({ ok: true });
});

export default router;
