import type { Role } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { cursorArgs, toPage } from '../utils/pagination.js';

/** Riwayat poin beserta saldo poin. Nasabah hanya melihat miliknya; petugas/admin dapat memfilter. */
export async function listPoints(params: {
  requesterId: string;
  requesterRole: Role;
  userId?: string;
  cursor?: string;
  limit: number;
}) {
  const targetUserId =
    params.requesterRole !== 'NASABAH' && params.userId ? params.userId : params.requesterId;

  const user = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, name: true, points: true },
  });

  if (!user) {
    throw new HttpError(404, 'Pengguna tidak ditemukan');
  }

  const rows = await prisma.pointEntry.findMany({
    where: { userId: targetUserId },
    orderBy: { createdAt: 'desc' },
    ...cursorArgs(params.cursor, params.limit),
  });

  const { items, nextCursor } = toPage(rows, params.limit);
  return { user, entries: items, nextCursor };
}
