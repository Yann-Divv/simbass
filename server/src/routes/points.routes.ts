import { Router } from 'express';
import { listPoints } from '../services/points.service.js';
import { requireAuth } from '../middlewares/auth.js';

export const pointRouter = Router();

pointRouter.use(requireAuth);

// Riwayat & saldo poin. Nasabah melihat miliknya; petugas/admin dapat memfilter `?userId=`.
pointRouter.get('/', async (req, res) => {
  const result = await listPoints({
    requesterId: req.user!.id,
    requesterRole: req.user!.role,
    userId: typeof req.query.userId === 'string' ? req.query.userId : undefined,
  });

  res.json(result);
});
