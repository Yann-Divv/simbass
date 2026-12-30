import type { PickupStatus, Role } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import type { CreatePickupInput, UpdatePickupInput } from '../schemas/pickup.schema.js';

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

const pickupInclude = {
  user: { select: { id: true, name: true, email: true, phone: true } },
} as const;

/**
 * Membuat permintaan penjemputan. Nasabah mengajukan untuk dirinya sendiri,
 * petugas/admin dapat mengajukan atas nama nasabah tertentu.
 */
export async function createPickup(
  input: CreatePickupInput,
  requester: { id: string; role: Role },
) {
  const userId = requester.role === 'NASABAH' ? requester.id : input.userId;

  if (!userId) {
    throw new HttpError(400, 'Nasabah wajib dipilih');
  }

  const nasabah = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!nasabah) {
    throw new HttpError(404, 'Nasabah tidak ditemukan');
  }

  return prisma.pickupRequest.create({
    data: {
      code: generateCode('PKP'),
      userId: nasabah.id,
      address: input.address,
      scheduledAt: input.scheduledAt ?? null,
      note: input.note ?? null,
      status: 'PENDING',
    },
    include: pickupInclude,
  });
}

export async function listPickups(params: {
  requesterId: string;
  requesterRole: Role;
  userId?: string;
  status?: PickupStatus;
}) {
  return prisma.pickupRequest.findMany({
    where: {
      ...(params.requesterRole === 'NASABAH'
        ? { userId: params.requesterId }
        : params.userId
          ? { userId: params.userId }
          : {}),
      ...(params.status ? { status: params.status } : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: pickupInclude,
  });
}

export async function getPickupById(id: string, requester: { id: string; role: Role }) {
  const pickup = await prisma.pickupRequest.findUnique({ where: { id }, include: pickupInclude });

  if (!pickup) {
    throw new HttpError(404, 'Permintaan penjemputan tidak ditemukan');
  }

  if (requester.role === 'NASABAH' && pickup.userId !== requester.id) {
    throw new HttpError(403, 'Akses ditolak');
  }

  return pickup;
}

/** Memperbarui status/jadwal/catatan penjemputan (khusus petugas/admin). */
export async function updatePickup(id: string, input: UpdatePickupInput) {
  const pickup = await prisma.pickupRequest.findUnique({ where: { id }, select: { id: true } });

  if (!pickup) {
    throw new HttpError(404, 'Permintaan penjemputan tidak ditemukan');
  }

  return prisma.pickupRequest.update({
    where: { id },
    data: {
      ...(input.status ? { status: input.status } : {}),
      ...(input.scheduledAt !== undefined ? { scheduledAt: input.scheduledAt } : {}),
      ...(input.note !== undefined ? { note: input.note } : {}),
    },
    include: pickupInclude,
  });
}
