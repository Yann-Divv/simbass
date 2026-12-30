import { Router } from 'express';
import { createWithdrawalSchema } from '../schemas/withdrawal.schema.js';
import {
  createWithdrawal,
  getWithdrawalById,
  listWithdrawals,
} from '../services/withdrawal.service.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

export const withdrawalRouter = Router();

withdrawalRouter.use(requireAuth);

// Mencatat penarikan saldo — hanya PETUGAS/ADMIN.
withdrawalRouter.post('/', requireRole('PETUGAS', 'ADMIN'), async (req, res) => {
  const input = createWithdrawalSchema.parse(req.body);
  const withdrawal = await createWithdrawal(input, req.user!.id);
  res.status(201).json({ withdrawal });
});

// Daftar penarikan: nasabah melihat miliknya, petugas/admin melihat semua.
withdrawalRouter.get('/', async (req, res) => {
  const withdrawals = await listWithdrawals({
    requesterId: req.user!.id,
    requesterRole: req.user!.role,
    userId: typeof req.query.userId === 'string' ? req.query.userId : undefined,
  });

  res.json({ withdrawals });
});

withdrawalRouter.get('/:id', async (req, res) => {
  const withdrawal = await getWithdrawalById(req.params.id, {
    id: req.user!.id,
    role: req.user!.role,
  });

  res.json({ withdrawal });
});
