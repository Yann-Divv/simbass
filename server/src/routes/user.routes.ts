import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

export const userRouter = Router();

const listQuerySchema = z.object({
  role: z.enum(['NASABAH', 'PETUGAS', 'ADMIN']).optional(),
});

// Daftar pengguna — hanya PETUGAS & ADMIN (RBAC).
userRouter.get('/', requireAuth, requireRole('PETUGAS', 'ADMIN'), async (req, res) => {
  const { role } = listQuerySchema.parse(req.query);

  const users = await prisma.user.findMany({
    where: role ? { role } : {},
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      balance: true,
      points: true,
      unitId: true,
      createdAt: true,
    },
  });

  res.json({ users });
});
