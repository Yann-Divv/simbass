import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import { listLedger } from '../services/ledger.service.js';

export const ledgerRouter = Router();

// Riwayat saldo (buku besar). Nasabah melihat miliknya; petugas/admin dapat memfilter ?userId=.
ledgerRouter.get('/', requireAuth, async (req, res) => {
  const result = await listLedger({
    requesterId: req.user!.id,
    requesterRole: req.user!.role,
    userId: typeof req.query.userId === 'string' ? req.query.userId : undefined,
  });

  res.json(result);
});
