import { Router } from 'express';
import { z } from 'zod';
import { createWithdrawalSchema } from '../schemas/withdrawal.schema.js';
import {
  cancelWithdrawal,
  createWithdrawal,
  getWithdrawalById,
  listWithdrawals,
} from '../services/withdrawal.service.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { paginationQuerySchema } from '../utils/pagination.js';

export const withdrawalRouter = Router();

const listQuerySchema = paginationQuerySchema.extend({ userId: z.string().optional() });

withdrawalRouter.use(requireAuth);

// Mencatat penarikan saldo — hanya PETUGAS/ADMIN.
withdrawalRouter.post('/', requireRole('PETUGAS', 'ADMIN'), async (req, res) => {
  const input = createWithdrawalSchema.parse(req.body);
  const withdrawal = await createWithdrawal(input, req.user!.id);
  res.status(201).json({ withdrawal });
});

// Daftar penarikan: nasabah melihat miliknya, petugas/admin melihat semua.
withdrawalRouter.get('/', async (req, res) => {
  const query = listQuerySchema.parse(req.query);
  const result = await listWithdrawals({
    requesterId: req.user!.id,
    requesterRole: req.user!.role,
    userId: query.userId,
    cursor: query.cursor,
    limit: query.limit,
  });

  res.json(result);
});

withdrawalRouter.get('/:id', async (req, res) => {
  const withdrawal = await getWithdrawalById(req.params.id, {
    id: req.user!.id,
    role: req.user!.role,
  });

  res.json({ withdrawal });
});

// Membatalkan penarikan & mengembalikan saldo — hanya PETUGAS/ADMIN.
withdrawalRouter.post('/:id/cancel', requireRole('PETUGAS', 'ADMIN'), async (req, res) => {
  const withdrawal = await cancelWithdrawal(String(req.params.id));
  res.json({ withdrawal });
});
