import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedPath = path.join(__dirname, '..', 'data', 'seed.json');
const seed = JSON.parse(fs.readFileSync(seedPath, 'utf-8'));

const reset = process.argv.includes('--force') || process.env.SEED_FORCE === '1';

const taskCount = db.prepare('SELECT COUNT(*) AS n FROM tasks').get().n;
if (taskCount > 0 && !reset) {
  console.log(`Database already has ${taskCount} tasks. Use "npm run seed -- --force" to reset.`);
  process.exit(0);
}

const seedAll = db.transaction(() => {
  db.prepare('DELETE FROM tasks').run();
  db.prepare('DELETE FROM departments').run();
  db.prepare("DELETE FROM sqlite_sequence WHERE name='tasks'").run();

  const insDept = db.prepare(
    'INSERT INTO departments (name, function, hod, position) VALUES (?, ?, ?, ?)'
  );
  seed.departments.forEach((d, i) => insDept.run(d.name, d.function || '', d.hod || '', i));

  const insTask = db.prepare(`
    INSERT INTO tasks
      (task_code, department, employee, manager, description, priority,
       start_date, due_date, status, percent_complete, project_ref, dependency, remarks)
    VALUES
      (@task_code, @department, @employee, @manager, @description, @priority,
       @start_date, @due_date, @status, @percent_complete, @project_ref, @dependency, @remarks)
  `);
  for (const t of seed.tasks) {
    insTask.run({
      task_code: t.task_code || '',
      department: t.department,
      employee: t.employee,
      manager: t.manager || '',
      description: t.description || '',
      priority: t.priority || 'Medium',
      start_date: t.start_date || null,
      due_date: t.due_date || null,
      status: t.status || 'Not Started',
      percent_complete: Number.isFinite(t.percent_complete) ? t.percent_complete : 0,
      project_ref: t.project_ref || '',
      dependency: t.dependency || '',
      remarks: t.remarks || '',
    });
  }
});

seedAll();

const n = db.prepare('SELECT COUNT(*) AS n FROM tasks').get().n;
const d = db.prepare('SELECT COUNT(*) AS n FROM departments').get().n;
console.log(`Seeded ${d} departments and ${n} tasks.`);
