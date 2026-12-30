import { Router } from 'express';
import { createDepositSchema } from '../schemas/deposit.schema.js';
import { createDeposit, getDepositById, listDeposits } from '../services/deposit.service.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

export const depositRouter = Router();

depositRouter.use(requireAuth);

// Mencatat setoran — hanya PETUGAS/ADMIN.
depositRouter.post('/', requireRole('PETUGAS', 'ADMIN'), async (req, res) => {
  const input = createDepositSchema.parse(req.body);
  const deposit = await createDeposit(input, req.user!.id);
  res.status(201).json({ deposit });
});

// Daftar setoran: nasabah melihat miliknya, petugas/admin melihat semua.
depositRouter.get('/', async (req, res) => {
  const deposits = await listDeposits({
    requesterId: req.user!.id,
    requesterRole: req.user!.role,
    userId: typeof req.query.userId === 'string' ? req.query.userId : undefined,
  });

  res.json({ deposits });
});

depositRouter.get('/:id', async (req, res) => {
  const deposit = await getDepositById(req.params.id, {
    id: req.user!.id,
    role: req.user!.role,
  });

  res.json({ deposit });
});
