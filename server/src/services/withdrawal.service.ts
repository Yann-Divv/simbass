import type { Role } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { createWithUniqueCode } from '../utils/code.js';
import { cursorArgs, toPage } from '../utils/pagination.js';
import type { CreateWithdrawalInput } from '../schemas/withdrawal.schema.js';

const withdrawalInclude = {
  user: { select: { id: true, name: true, email: true } },
} as const;

/**
 * Mencatat penarikan saldo oleh petugas/admin di tempat.
 * Saldo langsung dipotong dan dicatat pada buku besar (ledger) dalam satu transaksi.
 */
export async function createWithdrawal(input: CreateWithdrawalInput, officerId: string) {
  return createWithUniqueCode('WDR', (code) =>
    prisma.$transaction(async (tx) => {
      // Hanya nasabah (bukan petugas/admin) yang boleh melakukan penarikan.
      const nasabah = await tx.user.findFirst({
        where: { id: input.userId, role: 'NASABAH' },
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

      const user = await tx.user.findUniqueOrThrow({
        where: { id: nasabah.id },
        select: { balance: true },
      });

      const withdrawal = await tx.withdrawal.create({
        data: {
          code,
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
          balanceAfter: user.balance,
          description: `Penarikan saldo ${withdrawal.code}`,
          withdrawalId: withdrawal.id,
        },
      });

      return withdrawal;
    }),
  );
}

export async function listWithdrawals(params: {
  requesterId: string;
  requesterRole: Role;
  userId?: string;
  cursor?: string;
  limit: number;
}) {
  const where =
    params.requesterRole === 'NASABAH'
      ? { userId: params.requesterId }
      : params.userId
        ? { userId: params.userId }
        : {};

  const rows = await prisma.withdrawal.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    ...cursorArgs(params.cursor, params.limit),
    include: withdrawalInclude,
  });

  const { items, nextCursor } = toPage(rows, params.limit);
  return { withdrawals: items, nextCursor };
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

/**
 * Membatalkan penarikan yang sudah dibayar dan mengembalikan saldo ke nasabah.
 * Pengembalian saldo dan entri ledger pembalik (`ADJUSTMENT` positif) ditulis
 * dalam satu transaksi agar konsisten.
 */
export async function cancelWithdrawal(id: string) {
  return prisma.$transaction(async (tx) => {
    const withdrawal = await tx.withdrawal.findUnique({
      where: { id },
      select: { id: true, code: true, userId: true, amount: true, status: true },
    });

    if (!withdrawal) {
      throw new HttpError(404, 'Penarikan tidak ditemukan');
    }
    if (withdrawal.status === 'CANCELLED') {
      throw new HttpError(400, 'Penarikan sudah dibatalkan');
    }
    if (withdrawal.status !== 'PAID') {
      throw new HttpError(400, 'Hanya penarikan berstatus PAID yang dapat dibatalkan');
    }

    const user = await tx.user.update({
      where: { id: withdrawal.userId },
      data: { balance: { increment: withdrawal.amount } },
      select: { balance: true },
    });

    await tx.ledgerEntry.create({
      data: {
        userId: withdrawal.userId,
        type: 'ADJUSTMENT',
        amount: withdrawal.amount,
        balanceAfter: user.balance,
        description: `Pembatalan penarikan ${withdrawal.code}`,
      },
    });

    return tx.withdrawal.update({
      where: { id: withdrawal.id },
      data: { status: 'CANCELLED' },
      include: withdrawalInclude,
    });
  });
}
