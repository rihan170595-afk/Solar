import { Router } from 'express';
import db from '../db.js';
import { STATUSES, PRIORITIES } from '../lib.js';

const router = Router();

// GET /api/departments — departments with live task counts
router.get('/departments', (req, res) => {
  const rows = db.prepare(`
    SELECT d.name, d.function, d.hod, d.position,
           COUNT(t.id)                                        AS total,
           COALESCE(SUM(t.status = 'Completed'), 0)           AS completed,
           COALESCE(SUM(t.status <> 'Completed'), 0)          AS open
    FROM departments d
    LEFT JOIN tasks t ON t.department = d.name
    GROUP BY d.name
    ORDER BY d.position
  `).all();
  res.json(rows);
});

// GET /api/employees?department=... — distinct employees
router.get('/employees', (req, res) => {
  const { department } = req.query;
  let rows;
  if (department && department !== 'all' && department !== '(All)') {
    rows = db.prepare(
      'SELECT DISTINCT employee FROM tasks WHERE department = ? ORDER BY employee'
    ).all(department);
  } else {
    rows = db.prepare('SELECT DISTINCT employee FROM tasks ORDER BY employee').all();
  }
  res.json(rows.map((r) => r.employee));
});

// GET /api/meta — enum values for the client (dropdowns)
router.get('/meta', (req, res) => {
  res.json({ statuses: STATUSES, priorities: PRIORITIES });
});

export default router;
