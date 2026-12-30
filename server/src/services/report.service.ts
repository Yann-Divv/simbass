import type { PickupStatus } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

const DAYS = 30;

function toDateKey(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Ringkasan statistik untuk laporan: total setoran/penarikan, jumlah nasabah,
 * tren setoran harian (30 hari), jenis sampah teratas, dan status penjemputan.
 */
export async function getSummary() {
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (DAYS - 1));

  const [depositAgg, withdrawalAgg, nasabahCount, activeWasteTypes, pickupGroups, recentDeposits, topItems] =
    await Promise.all([
      prisma.deposit.aggregate({
        where: { status: 'COMPLETED' },
        _count: { _all: true },
        _sum: { totalWeight: true, totalAmount: true },
      }),
      prisma.withdrawal.aggregate({
        where: { status: 'PAID' },
        _count: { _all: true },
        _sum: { amount: true },
      }),
      prisma.user.count({ where: { role: 'NASABAH' } }),
      prisma.wasteType.count({ where: { isActive: true } }),
      prisma.pickupRequest.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.deposit.findMany({
        where: { status: 'COMPLETED', createdAt: { gte: since } },
        select: { createdAt: true, totalWeight: true, totalAmount: true },
      }),
      prisma.depositItem.groupBy({
        by: ['wasteTypeId'],
        _sum: { weight: true, subtotal: true },
        orderBy: { _sum: { subtotal: 'desc' } },
        take: 5,
      }),
    ]);

  // Bucket setoran per hari (diisi 0 untuk hari tanpa setoran agar grafik utuh).
  const dayMap = new Map<string, { count: number; weight: number; amount: number }>();
  for (let i = 0; i < DAYS; i += 1) {
    const day = new Date(since);
    day.setDate(since.getDate() + i);
    dayMap.set(toDateKey(day), { count: 0, weight: 0, amount: 0 });
  }
  for (const deposit of recentDeposits) {
    const bucket = dayMap.get(toDateKey(deposit.createdAt));
    if (!bucket) continue;
    bucket.count += 1;
    bucket.weight += Number(deposit.totalWeight);
    bucket.amount += deposit.totalAmount;
  }

  const wasteTypeIds = topItems.map((item) => item.wasteTypeId);
  const wasteTypes = await prisma.wasteType.findMany({
    where: { id: { in: wasteTypeIds } },
    select: { id: true, name: true },
  });
  const nameMap = new Map(wasteTypes.map((item) => [item.id, item.name]));

  const pickupsByStatus: Record<PickupStatus, number> = {
    PENDING: 0,
    SCHEDULED: 0,
    COMPLETED: 0,
    CANCELLED: 0,
  };
  for (const group of pickupGroups) {
    pickupsByStatus[group.status] = group._count._all;
  }

  const totalDepositAmount = depositAgg._sum.totalAmount ?? 0;
  const totalWithdrawalAmount = withdrawalAgg._sum.amount ?? 0;

  return {
    totals: {
      deposits: {
        count: depositAgg._count._all,
        weight: Number(depositAgg._sum.totalWeight ?? 0),
        amount: totalDepositAmount,
      },
      withdrawals: {
        count: withdrawalAgg._count._all,
        amount: totalWithdrawalAmount,
      },
      netAmount: totalDepositAmount - totalWithdrawalAmount,
    },
    nasabahCount,
    activeWasteTypes,
    pickupsByStatus,
    depositsByDay: [...dayMap.entries()].map(([date, value]) => ({ date, ...value })),
    topWasteTypes: topItems.map((item) => ({
      name: nameMap.get(item.wasteTypeId) ?? 'Tidak diketahui',
      weight: Number(item._sum.weight ?? 0),
      amount: item._sum.subtotal ?? 0,
    })),
  };
}
