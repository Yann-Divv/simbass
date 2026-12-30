import type { Role } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';

export async function listLedger(params: {
  requesterId: string;
  requesterRole: Role;
  userId?: string;
}) {
  const targetUserId =
    params.requesterRole !== 'NASABAH' && params.userId ? params.userId : params.requesterId;

  const user = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, name: true, balance: true },
  });

  if (!user) {
    throw new HttpError(404, 'Pengguna tidak ditemukan');
  }

  const entries = await prisma.ledgerEntry.findMany({
    where: { userId: targetUserId },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return { user, entries };
}
