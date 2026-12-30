import { z } from 'zod';

export const createWithdrawalSchema = z.object({
  userId: z.string().min(1, 'Nasabah wajib dipilih'),
  amount: z.coerce
    .number()
    .int('Jumlah harus bilangan bulat')
    .positive('Jumlah harus lebih dari 0'),
  method: z.string().trim().max(50).optional(),
  note: z.string().trim().max(300).optional(),
});

export type CreateWithdrawalInput = z.infer<typeof createWithdrawalSchema>;
