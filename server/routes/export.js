import { Router } from 'express';
import { buildWorkbook } from '../excel.js';

const router = Router();

// GET /api/export?department=<name|all>&employee=&status=&priority=&search=
router.get('/', async (req, res) => {
  try {
    const { wb, filename } = await buildWorkbook(req.query);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    await wb.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Export failed:', err);
    res.status(500).json({ error: 'Failed to generate Excel file' });
  }
});

export default router;
