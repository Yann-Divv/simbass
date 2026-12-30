import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { cursorArgs, paginationQuerySchema, toPage } from '../utils/pagination.js';

export const userRouter = Router();

const listQuerySchema = paginationQuerySchema.extend({
  role: z.enum(['NASABAH', 'PETUGAS', 'ADMIN']).optional(),
});

// Daftar pengguna — hanya PETUGAS & ADMIN (RBAC).
userRouter.get('/', requireAuth, requireRole('PETUGAS', 'ADMIN'), async (req, res) => {
  const { role, cursor, limit } = listQuerySchema.parse(req.query);

  const rows = await prisma.user.findMany({
    where: role ? { role } : {},
    orderBy: { createdAt: 'desc' },
    ...cursorArgs(cursor, limit),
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

  const { items, nextCursor } = toPage(rows, limit);
  res.json({ users: items, nextCursor });
});
