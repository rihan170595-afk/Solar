import { Router } from 'express';
import { queryTasks } from './tasks.js';
import { STATUSES, PRIORITIES, DONE_STATUSES, AT_RISK_STATUSES, decorateTask } from '../lib.js';

const router = Router();

// GET /api/stats?department=&employee=&status=&priority=&search=
router.get('/', (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const tasks = queryTasks(req.query).map((t) => decorateTask(t, today));

  const total = tasks.length;
  const completed = tasks.filter((t) => DONE_STATUSES.has(t.status)).length;
  const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
  const open = total - completed;
  const overdue = tasks.filter((t) => t.overdue).length;
  const atRisk = tasks.filter((t) => AT_RISK_STATUSES.has(t.status)).length;
  const highCriticalOpen = tasks.filter(
    (t) => !DONE_STATUSES.has(t.status) && (t.priority === 'High' || t.priority === 'Critical')
  ).length;
  const avgComplete = total ? tasks.reduce((s, t) => s + t.percent_complete, 0) / total : 0;
  const completionRate = total ? completed / total : 0;

  const statusBreakdown = STATUSES.map((s) => ({
    label: s,
    count: tasks.filter((t) => t.status === s).length,
  }));
  const priorityBreakdown = PRIORITIES.map((p) => ({
    label: p,
    count: tasks.filter((t) => t.priority === p).length,
  }));

  // Per-department performance (respects employee/status/priority/search filters, ignores department filter)
  const perDeptQuery = { ...req.query };
  delete perDeptQuery.department;
  const scoped = queryTasks(perDeptQuery).map((t) => decorateTask(t, today));
  const byDept = {};
  for (const t of scoped) {
    const d = (byDept[t.department] ||= { department: t.department, total: 0, completed: 0, open: 0, overdue: 0 });
    d.total += 1;
    if (DONE_STATUSES.has(t.status)) d.completed += 1;
    else d.open += 1;
    if (t.overdue) d.overdue += 1;
  }
  const departmentPerformance = Object.values(byDept)
    .map((d) => ({ ...d, completionRate: d.total ? d.completed / d.total : 0 }))
    .sort((a, b) => b.total - a.total);

  // Portfolio health
  let health = 'Healthy';
  if (overdue > 0 || atRisk > 0) health = 'At Risk';
  if (overdue >= 3 || atRisk >= 3) health = 'Critical';

  res.json({
    total, completed, inProgress, open, overdue, atRisk, highCriticalOpen,
    avgComplete, completionRate, health,
    statusBreakdown, priorityBreakdown, departmentPerformance,
    reportingDate: today,
  });
});

export default router;
