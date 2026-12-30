import { Router } from 'express';
import { z } from 'zod';
import { createDepositSchema } from '../schemas/deposit.schema.js';
import {
  cancelDeposit,
  createDeposit,
  getDepositById,
  listDeposits,
} from '../services/deposit.service.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { paginationQuerySchema } from '../utils/pagination.js';

export const depositRouter = Router();

const listQuerySchema = paginationQuerySchema.extend({ userId: z.string().optional() });

depositRouter.use(requireAuth);

// Mencatat setoran — hanya PETUGAS/ADMIN.
depositRouter.post('/', requireRole('PETUGAS', 'ADMIN'), async (req, res) => {
  const input = createDepositSchema.parse(req.body);
  const deposit = await createDeposit(input, req.user!.id);
  res.status(201).json({ deposit });
});

// Daftar setoran: nasabah melihat miliknya, petugas/admin melihat semua.
depositRouter.get('/', async (req, res) => {
  const query = listQuerySchema.parse(req.query);
  const result = await listDeposits({
    requesterId: req.user!.id,
    requesterRole: req.user!.role,
    userId: query.userId,
    cursor: query.cursor,
    limit: query.limit,
  });

  res.json(result);
});

depositRouter.get('/:id', async (req, res) => {
  const deposit = await getDepositById(req.params.id, {
    id: req.user!.id,
    role: req.user!.role,
  });

  res.json({ deposit });
});

// Membatalkan setoran & menarik kembali saldo/poin — hanya PETUGAS/ADMIN.
depositRouter.post('/:id/cancel', requireRole('PETUGAS', 'ADMIN'), async (req, res) => {
  const deposit = await cancelDeposit(String(req.params.id));
  res.json({ deposit });
});
