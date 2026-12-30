import { Router } from 'express';
import { getSummary } from '../services/report.service.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

export const reportRouter = Router();

// Ringkasan laporan & statistik — hanya PETUGAS/ADMIN.
reportRouter.get('/summary', requireAuth, requireRole('PETUGAS', 'ADMIN'), async (_req, res) => {
  const summary = await getSummary();
  res.json({ summary });
});
