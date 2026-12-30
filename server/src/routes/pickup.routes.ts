import { Router } from 'express';
import {
  createPickupSchema,
  pickupListQuerySchema,
  updatePickupSchema,
} from '../schemas/pickup.schema.js';
import {
  createPickup,
  getPickupById,
  listPickups,
  updatePickup,
} from '../services/pickup.service.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { paginationQuerySchema } from '../utils/pagination.js';

export const pickupRouter = Router();

const listQuerySchema = pickupListQuerySchema.extend(paginationQuerySchema.shape);

pickupRouter.use(requireAuth);

// Mengajukan penjemputan — nasabah (untuk dirinya) atau petugas/admin (untuk nasabah).
pickupRouter.post('/', async (req, res) => {
  const input = createPickupSchema.parse(req.body);
  const pickup = await createPickup(input, { id: req.user!.id, role: req.user!.role });
  res.status(201).json({ pickup });
});

// Daftar permintaan: nasabah melihat miliknya, petugas/admin melihat semua.
pickupRouter.get('/', async (req, res) => {
  const query = listQuerySchema.parse(req.query);
  const result = await listPickups({
    requesterId: req.user!.id,
    requesterRole: req.user!.role,
    userId: query.userId,
    status: query.status,
    cursor: query.cursor,
    limit: query.limit,
  });

  res.json(result);
});

// Memperbarui status/jadwal — hanya PETUGAS/ADMIN.
pickupRouter.patch('/:id', requireRole('PETUGAS', 'ADMIN'), async (req, res) => {
  const input = updatePickupSchema.parse(req.body);
  const pickup = await updatePickup(String(req.params.id), input);
  res.json({ pickup });
});

pickupRouter.get('/:id', async (req, res) => {
  const pickup = await getPickupById(req.params.id, {
    id: req.user!.id,
    role: req.user!.role,
  });

  res.json({ pickup });
});
