import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'pgpl.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS departments (
    name     TEXT PRIMARY KEY,
    function TEXT DEFAULT '',
    hod      TEXT DEFAULT '',
    position INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    task_code        TEXT,
    department       TEXT NOT NULL,
    employee         TEXT NOT NULL,
    manager          TEXT DEFAULT '',
    description      TEXT NOT NULL,
    priority         TEXT NOT NULL DEFAULT 'Medium',
    start_date       TEXT,
    due_date         TEXT,
    status           TEXT NOT NULL DEFAULT 'Not Started',
    percent_complete INTEGER NOT NULL DEFAULT 0,
    project_ref      TEXT DEFAULT '',
    dependency       TEXT DEFAULT '',
    remarks          TEXT DEFAULT '',
    created_at       TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_tasks_department ON tasks(department);
  CREATE INDEX IF NOT EXISTS idx_tasks_employee   ON tasks(employee);
  CREATE INDEX IF NOT EXISTS idx_tasks_status     ON tasks(status);
`);

export default db;
