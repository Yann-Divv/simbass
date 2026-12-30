import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middlewares/auth.js';

export const wasteTypeRouter = Router();

// Daftar jenis sampah. Nasabah hanya melihat yang aktif; petugas/admin melihat semuanya.
wasteTypeRouter.get('/', requireAuth, async (req, res) => {
  const isOfficer = req.user!.role !== 'NASABAH';

  const wasteTypes = await prisma.wasteType.findMany({
    where: isOfficer ? {} : { isActive: true },
    orderBy: { name: 'asc' },
  });

  res.json({ wasteTypes });
});
