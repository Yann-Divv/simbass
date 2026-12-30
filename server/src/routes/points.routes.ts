import { Router } from 'express';
import { z } from 'zod';
import { listPoints } from '../services/points.service.js';
import { requireAuth } from '../middlewares/auth.js';
import { paginationQuerySchema } from '../utils/pagination.js';

export const pointRouter = Router();

const listQuerySchema = paginationQuerySchema.extend({ userId: z.string().optional() });

pointRouter.use(requireAuth);

// Riwayat & saldo poin. Nasabah melihat miliknya; petugas/admin dapat memfilter `?userId=`.
pointRouter.get('/', async (req, res) => {
  const query = listQuerySchema.parse(req.query);
  const result = await listPoints({
    requesterId: req.user!.id,
    requesterRole: req.user!.role,
    userId: query.userId,
    cursor: query.cursor,
    limit: query.limit,
  });

  res.json(result);
});
