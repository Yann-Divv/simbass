import { z } from 'zod';

// Nasabah selalu mengajukan untuk dirinya sendiri; petugas/admin boleh memilih nasabah.
export const createPickupSchema = z.object({
  userId: z.string().min(1).optional(),
  address: z.string().trim().min(1, 'Alamat wajib diisi').max(300),
  scheduledAt: z.coerce.date().optional(),
  note: z.string().trim().max(300).optional(),
});

export const updatePickupSchema = z.object({
  status: z.enum(['PENDING', 'SCHEDULED', 'COMPLETED', 'CANCELLED']).optional(),
  scheduledAt: z.coerce.date().optional(),
  note: z.string().trim().max(300).optional(),
});

export const pickupListQuerySchema = z.object({
  userId: z.string().optional(),
  status: z.enum(['PENDING', 'SCHEDULED', 'COMPLETED', 'CANCELLED']).optional(),
});

export type CreatePickupInput = z.infer<typeof createPickupSchema>;
export type UpdatePickupInput = z.infer<typeof updatePickupSchema>;
