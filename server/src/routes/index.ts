import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authRouter } from './auth.routes.js';
import { userRouter } from './user.routes.js';
import { wasteTypeRouter } from './wasteType.routes.js';
import { depositRouter } from './deposit.routes.js';
import { withdrawalRouter } from './withdrawal.routes.js';
import { pickupRouter } from './pickup.routes.js';
import { reportRouter } from './report.routes.js';
import { pointRouter } from './points.routes.js';
import { ledgerRouter } from './ledger.routes.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', userRouter);
apiRouter.use('/waste-types', wasteTypeRouter);
apiRouter.use('/deposits', depositRouter);
apiRouter.use('/withdrawals', withdrawalRouter);
apiRouter.use('/pickups', pickupRouter);
apiRouter.use('/reports', reportRouter);
apiRouter.use('/points', pointRouter);
apiRouter.use('/ledger', ledgerRouter);

// Liveness probe
apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Readiness probe: memastikan koneksi database aktif
apiRouter.get('/health/db', async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ status: 'ok', database: 'connected' });
});
