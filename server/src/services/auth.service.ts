import { prisma } from '../lib/prisma.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { HttpError } from '../utils/httpError.js';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema.js';

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  address: true,
  role: true,
  balance: true,
  points: true,
  unitId: true,
  createdAt: true,
} as const;

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new HttpError(409, 'Email sudah terdaftar');
  }

  if (input.phone) {
    const phoneTaken = await prisma.user.findUnique({ where: { phone: input.phone } });
    if (phoneTaken) {
      throw new HttpError(409, 'Nomor telepon sudah terdaftar');
    }
  }

  const passwordHash = await hashPassword(input.password);

  return prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone ?? null,
      address: input.address ?? null,
      passwordHash,
      role: 'NASABAH',
    },
    select: publicUserSelect,
  });
}

export async function authenticateUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw new HttpError(401, 'Email atau kata sandi salah');
  }

  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

export async function getPublicUserById(id: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: publicUserSelect });

  if (!user) {
    throw new HttpError(404, 'Pengguna tidak ditemukan');
  }

  return user;
}
