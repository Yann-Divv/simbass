import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { createWasteTypeSchema, updateWasteTypeSchema } from '../schemas/wasteType.schema.js';
import { createWasteType, updateWasteType } from '../services/wasteType.service.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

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

// Menambah jenis sampah — hanya ADMIN.
wasteTypeRouter.post('/', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const input = createWasteTypeSchema.parse(req.body);
  const wasteType = await createWasteType(input);
  res.status(201).json({ wasteType });
});

// Mengubah jenis sampah (nama/harga/unit/status) — hanya ADMIN.
wasteTypeRouter.patch('/:id', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const input = updateWasteTypeSchema.parse(req.body);
  const wasteType = await updateWasteType(String(req.params.id), input);
  res.json({ wasteType });
});
