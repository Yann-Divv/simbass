import { z } from 'zod';

export const createWasteTypeSchema = z.object({
  name: z.string().trim().min(1, 'Nama wajib diisi').max(100),
  pricePerKg: z.coerce
    .number()
    .int('Harga harus bilangan bulat')
    .min(0, 'Harga tidak boleh negatif'),
  unit: z.string().trim().min(1).max(20).optional(),
  isActive: z.boolean().optional(),
});

export const updateWasteTypeSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  pricePerKg: z.coerce.number().int('Harga harus bilangan bulat').min(0).optional(),
  unit: z.string().trim().min(1).max(20).optional(),
  isActive: z.boolean().optional(),
});

export type CreateWasteTypeInput = z.infer<typeof createWasteTypeSchema>;
export type UpdateWasteTypeInput = z.infer<typeof updateWasteTypeSchema>;
