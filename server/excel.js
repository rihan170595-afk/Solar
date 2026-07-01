import ExcelJS from 'exceljs';
import db from './db.js';
import { queryTasks } from './routes/tasks.js';

const BRAND = '1B7A43';       // PGPL green
const BRAND_LIGHT = 'E4F2E9';
const HEADER_TXT = 'FFFFFF';

const STATUS_FILL = {
  'Completed': 'C8E6C9',
  'In Progress': 'BBDEFB',
  'Not Started': 'ECEFF1',
  'On Hold': 'FFE0B2',
  'Blocked': 'FFCDD2',
  'Delayed': 'FFCDD2',
};

const COLUMNS = [
  { header: 'Task ID', key: 'task_code', width: 12 },
  { header: 'Employee', key: 'employee', width: 18 },
  { header: 'Reporting Manager / HOD', key: 'manager', width: 22 },
  { header: 'Task Description', key: 'description', width: 60 },
  { header: 'Priority', key: 'priority', width: 11 },
  { header: 'Start Date', key: 'start_date', width: 13 },
  { header: 'Due Date', key: 'due_date', width: 13 },
  { header: 'Status', key: 'status', width: 14 },
  { header: '% Complete', key: 'percent_complete', width: 11 },
  { header: 'Project / Site Reference', key: 'project_ref', width: 26 },
  { header: 'Dependency / Blocked By', key: 'dependency', width: 28 },
  { header: 'Remarks', key: 'remarks', width: 28 },
];

function addSheet(wb, name, meta, tasks) {
  // Excel sheet names: max 31 chars, no []:*?/\
  const safe = name.replace(/[[\]:*?/\\]/g, ' ').slice(0, 31);
  const ws = wb.addWorksheet(safe, {
    views: [{ state: 'frozen', ySplit: 4 }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1 },
  });

  const lastCol = COLUMNS.length;
  const colLetter = ws.getColumn(lastCol).letter;

  // Title
  ws.mergeCells(`A1:${colLetter}1`);
  const title = ws.getCell('A1');
  title.value = `PGPL — ${name} Department`;
  title.font = { bold: true, size: 15, color: { argb: HEADER_TXT } };
  title.alignment = { vertical: 'middle', horizontal: 'left' };
  title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND } };
  ws.getRow(1).height = 24;

  // Subtitle
  ws.mergeCells(`A2:${colLetter}2`);
  const sub = ws.getCell('A2');
  sub.value = `Function: ${meta.function || '—'}    |    Reporting Manager / HOD: ${meta.hod || '—'}    |    Tasks: ${tasks.length}    |    Exported: ${new Date().toISOString().slice(0, 10)}`;
  sub.font = { italic: true, size: 10, color: { argb: '444444' } };
  sub.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND_LIGHT } };
  ws.getRow(3).height = 4;

  // Header row (row 4)
  ws.columns = COLUMNS.map((c) => ({ key: c.key, width: c.width }));
  const headerRow = ws.getRow(4);
  COLUMNS.forEach((c, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = c.header;
    cell.font = { bold: true, color: { argb: HEADER_TXT }, size: 11 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = { bottom: { style: 'thin', color: { argb: BRAND } } };
  });
  headerRow.height = 26;

  // Data rows
  tasks.forEach((t) => {
    const row = ws.addRow({
      task_code: t.task_code,
      employee: t.employee,
      manager: t.manager,
      description: t.description,
      priority: t.priority,
      start_date: t.start_date || '',
      due_date: t.due_date || '',
      status: t.status,
      percent_complete: (t.percent_complete || 0) / 100,
      project_ref: t.project_ref,
      dependency: t.dependency,
      remarks: t.remarks,
    });
    row.alignment = { vertical: 'top', wrapText: true };
    row.getCell('description').alignment = { vertical: 'top', wrapText: true };
    row.getCell('percent_complete').numFmt = '0%';
    row.getCell('percent_complete').alignment = { horizontal: 'center', vertical: 'top' };
    ['priority', 'status', 'start_date', 'due_date'].forEach((k) => {
      row.getCell(k).alignment = { horizontal: 'center', vertical: 'top' };
    });
    const statusCell = row.getCell('status');
    const fill = STATUS_FILL[t.status];
    if (fill) statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fill } };
    if (t.priority === 'Critical') {
      row.getCell('priority').font = { bold: true, color: { argb: 'C62828' } };
    }
  });

  // Auto filter over the header + data
  if (tasks.length) {
    ws.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4 + tasks.length, column: lastCol } };
  }
  return ws;
}

function deptMeta(name) {
  return db.prepare('SELECT name, function, hod FROM departments WHERE name = ?').get(name) || {};
}

// Build a workbook. department = specific name, or 'all' for one sheet per department.
export async function buildWorkbook(query = {}) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'PGPL Task Management System';
  wb.created = new Date();

  const dept = query.department;
  if (!dept || dept === 'all' || dept === '(All)') {
    const departments = db.prepare('SELECT name, function, hod FROM departments ORDER BY position').all();
    for (const d of departments) {
      const tasks = queryTasks({ ...query, department: d.name });
      addSheet(wb, d.name, d, tasks);
    }
    return { wb, filename: `PGPL_All_Departments_${new Date().toISOString().slice(0, 10)}.xlsx` };
  }

  const meta = deptMeta(dept);
  const tasks = queryTasks(query);
  addSheet(wb, dept, meta, tasks);
  const safeName = dept.replace(/[^A-Za-z0-9]+/g, '_');
  return { wb, filename: `PGPL_${safeName}_${new Date().toISOString().slice(0, 10)}.xlsx` };
}
