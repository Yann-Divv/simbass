import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(3, 'Nama minimal 3 karakter').max(80),
  email: z.email('Email tidak valid'),
  phone: z.string().trim().min(8, 'Nomor telepon minimal 8 digit').max(20).optional(),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter').max(72),
  address: z.string().trim().max(200).optional(),
});

export const loginSchema = z.object({
  email: z.email('Email tidak valid'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
