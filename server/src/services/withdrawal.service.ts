import type { Role } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import type { CreateWithdrawalInput } from '../schemas/withdrawal.schema.js';

function generateCode(prefix: string) {
  const now = new Date();
  const ymd = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('');
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${ymd}-${random}`;
}

const withdrawalInclude = {
  user: { select: { id: true, name: true, email: true } },
} as const;

/**
 * Mencatat penarikan saldo oleh petugas/admin di tempat.
 * Saldo langsung dipotong dan dicatat pada buku besar (ledger) dalam satu transaksi.
 */
export async function createWithdrawal(input: CreateWithdrawalInput, officerId: string) {
  return prisma.$transaction(async (tx) => {
    const nasabah = await tx.user.findUnique({
      where: { id: input.userId },
      select: { id: true },
    });

    if (!nasabah) {
      throw new HttpError(404, 'Nasabah tidak ditemukan');
    }

    // Potong saldo secara atomik; gagal jika saldo tidak mencukupi (mencegah saldo negatif).
    const updated = await tx.user.updateMany({
      where: { id: nasabah.id, balance: { gte: input.amount } },
      data: { balance: { decrement: input.amount } },
    });

    if (updated.count === 0) {
      throw new HttpError(400, 'Saldo nasabah tidak mencukupi');
    }

    const user = await tx.user.findUnique({
      where: { id: nasabah.id },
      select: { balance: true },
    });

    const withdrawal = await tx.withdrawal.create({
      data: {
        code: generateCode('WDR'),
        userId: nasabah.id,
        amount: input.amount,
        status: 'PAID',
        method: input.method ?? null,
        approvedById: officerId,
        note: input.note ?? null,
      },
      include: withdrawalInclude,
    });

    await tx.ledgerEntry.create({
      data: {
        userId: nasabah.id,
        type: 'WITHDRAWAL',
        amount: -input.amount,
        balanceAfter: user!.balance,
        description: `Penarikan saldo ${withdrawal.code}`,
        withdrawalId: withdrawal.id,
      },
    });

    return withdrawal;
  });
}

export async function listWithdrawals(params: {
  requesterId: string;
  requesterRole: Role;
  userId?: string;
}) {
  const where =
    params.requesterRole === 'NASABAH'
      ? { userId: params.requesterId }
      : params.userId
        ? { userId: params.userId }
        : {};

  return prisma.withdrawal.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: withdrawalInclude,
  });
}

export async function getWithdrawalById(id: string, requester: { id: string; role: Role }) {
  const withdrawal = await prisma.withdrawal.findUnique({
    where: { id },
    include: withdrawalInclude,
  });

  if (!withdrawal) {
    throw new HttpError(404, 'Penarikan tidak ditemukan');
  }

  if (requester.role === 'NASABAH' && withdrawal.userId !== requester.id) {
    throw new HttpError(403, 'Akses ditolak');
  }

  return withdrawal;
}
