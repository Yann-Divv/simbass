import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middlewares/auth.js';
import { listLedger } from '../services/ledger.service.js';
import { paginationQuerySchema } from '../utils/pagination.js';

export const ledgerRouter = Router();

const listQuerySchema = paginationQuerySchema.extend({ userId: z.string().optional() });

// Riwayat saldo (buku besar). Nasabah melihat miliknya; petugas/admin dapat memfilter ?userId=.
ledgerRouter.get('/', requireAuth, async (req, res) => {
  const query = listQuerySchema.parse(req.query);
  const result = await listLedger({
    requesterId: req.user!.id,
    requesterRole: req.user!.role,
    userId: query.userId,
    cursor: query.cursor,
    limit: query.limit,
  });

  res.json(result);
});
