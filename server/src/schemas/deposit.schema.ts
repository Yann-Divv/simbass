import { z } from 'zod';

export const depositItemSchema = z.object({
  wasteTypeId: z.string().min(1, 'Jenis sampah wajib dipilih'),
  weight: z.coerce.number().positive('Berat harus lebih dari 0').max(10000, 'Berat tidak wajar'),
});

export const createDepositSchema = z.object({
  userId: z.string().min(1, 'Nasabah wajib dipilih'),
  unitId: z.string().min(1).optional(),
  note: z.string().trim().max(300).optional(),
  items: z.array(depositItemSchema).min(1, 'Minimal satu jenis sampah'),
});

export type CreateDepositInput = z.infer<typeof createDepositSchema>;
