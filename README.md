# PGPL — Renewable Energy Task Management System

Enterprise task management software for **Patel Greentech Private Limited (PGPL)**, a
renewable energy company. It provides a company-wide portfolio dashboard plus per-department
task registers across 11 departments, full task CRUD, and **one-click Excel export for every
department** (and the whole company).

Built from the source workbook `PGPL_Task_Management_Detailed.xlsx` (28 seed tasks, 21 employees).

## Features

- **Master Dashboard** — executive summary (totals, completion rate, overdue, at-risk,
  avg % complete), portfolio-health badge, status & priority charts, and a department
  performance table. Filter by department and employee.
- **Department views** — each of the 11 departments (EPMO, Projects, Project Development,
  Business Development, HR & Admin, Finance, Design & Engineering, Procurement, Legal, QHSE,
  Land) has its own task register, stat cards, and filters (employee, status, priority, search).
- **Full CRUD** — add, edit, delete and reassign tasks. Changes persist in SQLite.
- **Excel export** — every department can download a formatted `.xlsx` of its tasks
  (respecting active filters); the dashboard can download a workbook with one sheet per
  department. Powered by ExcelJS.
- Overdue tasks are highlighted automatically.

## Tech stack

- **Frontend:** React 18 + Vite + Recharts
- **Backend:** Node.js + Express
- **Database:** SQLite (`better-sqlite3`)
- **Excel:** ExcelJS

## Getting started

```bash
# 1. Install dependencies (root + client)
npm install

# 2. Seed the database from the source workbook data (one-time)
npm run seed            # use: npm run seed -- --force  to reset

# 3a. Development (Vite dev server + API with proxy)
npm run dev             # client: http://localhost:5173  · API: http://localhost:4000

# 3b. Production (build client, serve everything from Express)
npm run build
npm start               # http://localhost:4000
```

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/departments` | Departments with live task counts |
| GET | `/api/employees?department=` | Distinct employees |
| GET | `/api/meta` | Status & priority enums |
| GET | `/api/tasks?department=&employee=&status=&priority=&search=` | Filtered tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/stats?...` | Dashboard rollups |
| GET | `/api/export?department=<name\|all>&...` | Download formatted `.xlsx` |

## Project structure

```
data/seed.json      Seed data extracted from the source workbook
server/             Express API, SQLite, ExcelJS export
client/             React + Vite single-page app
```
