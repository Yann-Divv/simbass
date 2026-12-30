import type { Role } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { createWithUniqueCode } from '../utils/code.js';
import { cursorArgs, toPage } from '../utils/pagination.js';
import type { CreateDepositInput } from '../schemas/deposit.schema.js';

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

/** Rasio poin reward: 1 poin per Rp1.000 nilai setoran. */
const RUPIAH_PER_POINT = 1000;

const depositInclude = {
  user: { select: { id: true, name: true, email: true } },
  officer: { select: { id: true, name: true } },
  items: { include: { wasteType: { select: { name: true, unit: true } } } },
} as const;

/**
 * Mencatat setoran sampah sekaligus memperbarui saldo dan buku besar (ledger).
 * Semua langkah dijalankan dalam satu transaksi agar saldo selalu konsisten
 * dengan entri ledger. Kode setoran dibuat ulang otomatis bila terjadi tabrakan.
 */
export async function createDeposit(input: CreateDepositInput, officerId: string) {
  return createWithUniqueCode('SET', (code) =>
    prisma.$transaction(async (tx) => {
      // Hanya nasabah (bukan petugas/admin) yang boleh menjadi tujuan setoran.
      const nasabah = await tx.user.findFirst({
        where: { id: input.userId, role: 'NASABAH' },
        select: { id: true },
      });

      if (!nasabah) {
        throw new HttpError(404, 'Nasabah tidak ditemukan');
      }

      const wasteTypeIds = [...new Set(input.items.map((item) => item.wasteTypeId))];
      const wasteTypes = await tx.wasteType.findMany({ where: { id: { in: wasteTypeIds } } });
      const wasteTypeMap = new Map(wasteTypes.map((wasteType) => [wasteType.id, wasteType]));

      const items = input.items.map((item) => {
        const wasteType = wasteTypeMap.get(item.wasteTypeId);
        if (!wasteType) {
          throw new HttpError(400, 'Jenis sampah tidak ditemukan');
        }
        if (!wasteType.isActive) {
          throw new HttpError(400, `Jenis sampah "${wasteType.name}" sedang tidak aktif`);
        }

        const weight = round2(item.weight);
        return {
          wasteTypeId: wasteType.id,
          weight,
          pricePerKg: wasteType.pricePerKg,
          subtotal: Math.round(weight * wasteType.pricePerKg),
        };
      });

      const totalWeight = round2(items.reduce((sum, item) => sum + item.weight, 0));
      const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
      const pointsEarned = Math.floor(totalAmount / RUPIAH_PER_POINT);

      const deposit = await tx.deposit.create({
        data: {
          code,
          userId: nasabah.id,
          unitId: input.unitId ?? null,
          officerId,
          totalWeight,
          totalAmount,
          status: 'COMPLETED',
          note: input.note ?? null,
          items: { create: items },
        },
        include: depositInclude,
      });

      // `increment` bersifat atomik sehingga `balanceAfter` saldo & poin selalu akurat.
      const updatedUser = await tx.user.update({
        where: { id: nasabah.id },
        data: {
          balance: { increment: totalAmount },
          ...(pointsEarned > 0 ? { points: { increment: pointsEarned } } : {}),
        },
        select: { balance: true, points: true },
      });

      await tx.ledgerEntry.create({
        data: {
          userId: nasabah.id,
          type: 'DEPOSIT',
          amount: totalAmount,
          balanceAfter: updatedUser.balance,
          description: `Setoran sampah ${deposit.code}`,
          depositId: deposit.id,
        },
      });

      // Poin reward otomatis dari nilai setoran (buku poin terpisah dari saldo).
      if (pointsEarned > 0) {
        await tx.pointEntry.create({
          data: {
            userId: nasabah.id,
            amount: pointsEarned,
            balanceAfter: updatedUser.points,
            description: `Poin dari setoran ${deposit.code}`,
            depositId: deposit.id,
          },
        });
      }

      return deposit;
    }),
  );
}

export async function listDeposits(params: {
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

  const rows = await prisma.deposit.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    ...cursorArgs(params.cursor, params.limit),
    include: depositInclude,
  });

  const { items, nextCursor } = toPage(rows, params.limit);
  return { deposits: items, nextCursor };
}

export async function getDepositById(id: string, requester: { id: string; role: Role }) {
  const deposit = await prisma.deposit.findUnique({
    where: { id },
    include: depositInclude,
  });

  if (!deposit) {
    throw new HttpError(404, 'Setoran tidak ditemukan');
  }

  if (requester.role === 'NASABAH' && deposit.userId !== requester.id) {
    throw new HttpError(403, 'Akses ditolak');
  }

  return deposit;
}

/**
 * Membatalkan setoran (koreksi kesalahan input). Saldo ditarik kembali dan poin
 * yang pernah diberikan dibatalkan, seluruhnya dalam satu transaksi. Entri
 * ledger pembalik dicatat sebagai `ADJUSTMENT` bernilai negatif. Gagal bila
 * saldo/poin nasabah tidak mencukupi untuk ditarik kembali.
 */
export async function cancelDeposit(id: string) {
  return prisma.$transaction(async (tx) => {
    const deposit = await tx.deposit.findUnique({
      where: { id },
      select: { id: true, code: true, userId: true, totalAmount: true, status: true },
    });

    if (!deposit) {
      throw new HttpError(404, 'Setoran tidak ditemukan');
    }
    if (deposit.status === 'CANCELLED') {
      throw new HttpError(400, 'Setoran sudah dibatalkan');
    }
    if (deposit.status !== 'COMPLETED') {
      throw new HttpError(400, 'Hanya setoran berstatus COMPLETED yang dapat dibatalkan');
    }

    // Tarik kembali saldo secara atomik (mencegah saldo negatif).
    const balanceUpdate = await tx.user.updateMany({
      where: { id: deposit.userId, balance: { gte: deposit.totalAmount } },
      data: { balance: { decrement: deposit.totalAmount } },
    });
    if (balanceUpdate.count === 0) {
      throw new HttpError(400, 'Saldo nasabah tidak mencukupi untuk membatalkan setoran ini');
    }

    // Batalkan poin yang pernah diberikan dari setoran ini.
    const pointEntry = await tx.pointEntry.findFirst({
      where: { depositId: deposit.id },
      select: { amount: true },
    });
    const pointsToRevert = pointEntry?.amount ?? 0;

    if (pointsToRevert > 0) {
      const pointsUpdate = await tx.user.updateMany({
        where: { id: deposit.userId, points: { gte: pointsToRevert } },
        data: { points: { decrement: pointsToRevert } },
      });
      if (pointsUpdate.count === 0) {
        throw new HttpError(400, 'Poin nasabah tidak mencukupi untuk membatalkan setoran ini');
      }
    }

    const user = await tx.user.findUniqueOrThrow({
      where: { id: deposit.userId },
      select: { balance: true, points: true },
    });

    await tx.ledgerEntry.create({
      data: {
        userId: deposit.userId,
        type: 'ADJUSTMENT',
        amount: -deposit.totalAmount,
        balanceAfter: user.balance,
        description: `Pembatalan setoran ${deposit.code}`,
      },
    });

    if (pointsToRevert > 0) {
      await tx.pointEntry.create({
        data: {
          userId: deposit.userId,
          amount: -pointsToRevert,
          balanceAfter: user.points,
          description: `Pembatalan poin setoran ${deposit.code}`,
        },
      });
    }

    return tx.deposit.update({
      where: { id: deposit.id },
      data: { status: 'CANCELLED' },
      include: depositInclude,
    });
  });
}
