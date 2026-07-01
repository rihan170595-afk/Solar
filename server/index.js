import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import './db.js';
import tasksRouter from './routes/tasks.js';
import metaRouter from './routes/meta.js';
import statsRouter from './routes/stats.js';
import exportRouter from './routes/export.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// API routes
app.use('/api/tasks', tasksRouter);
app.use('/api/stats', statsRouter);
app.use('/api/export', exportRouter);
app.use('/api', metaRouter);

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Serve built client in production
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// JSON 404 for unknown API routes
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(PORT, () => {
  console.log(`PGPL Task Management API running on http://localhost:${PORT}`);
});
