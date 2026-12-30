import type { Role } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import type { CreateDepositInput } from '../schemas/deposit.schema.js';

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

/** Rasio poin reward: 1 poin per Rp1.000 nilai setoran. */
const RUPIAH_PER_POINT = 1000;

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

const depositInclude = {
  user: { select: { id: true, name: true, email: true } },
  officer: { select: { id: true, name: true } },
  items: { include: { wasteType: { select: { name: true, unit: true } } } },
} as const;

/**
 * Mencatat setoran sampah sekaligus memperbarui saldo dan buku besar (ledger).
 * Semua langkah dijalankan dalam satu transaksi agar saldo selalu konsisten
 * dengan entri ledger.
 */
export async function createDeposit(input: CreateDepositInput, officerId: string) {
  return prisma.$transaction(async (tx) => {
    const nasabah = await tx.user.findUnique({
      where: { id: input.userId },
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
        code: generateCode('SET'),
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
  });
}

export async function listDeposits(params: {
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

  return prisma.deposit.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: depositInclude,
  });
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
