import type { PickupStatus, Role } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { createWithUniqueCode } from '../utils/code.js';
import { cursorArgs, toPage } from '../utils/pagination.js';
import type { CreatePickupInput, UpdatePickupInput } from '../schemas/pickup.schema.js';

/** Transisi status penjemputan yang diizinkan. */
const PICKUP_TRANSITIONS: Record<PickupStatus, PickupStatus[]> = {
  PENDING: ['SCHEDULED', 'CANCELLED'],
  SCHEDULED: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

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

  const nasabah = await prisma.user.findFirst({
    where: { id: userId, role: 'NASABAH' },
    select: { id: true },
  });
  if (!nasabah) {
    throw new HttpError(404, 'Nasabah tidak ditemukan');
  }

  return createWithUniqueCode('PKP', (code) =>
    prisma.pickupRequest.create({
      data: {
        code,
        userId: nasabah.id,
        address: input.address,
        scheduledAt: input.scheduledAt ?? null,
        note: input.note ?? null,
        status: 'PENDING',
      },
      include: pickupInclude,
    }),
  );
}

export async function listPickups(params: {
  requesterId: string;
  requesterRole: Role;
  userId?: string;
  status?: PickupStatus;
  cursor?: string;
  limit: number;
}) {
  const rows = await prisma.pickupRequest.findMany({
    where: {
      ...(params.requesterRole === 'NASABAH'
        ? { userId: params.requesterId }
        : params.userId
          ? { userId: params.userId }
          : {}),
      ...(params.status ? { status: params.status } : {}),
    },
    orderBy: { createdAt: 'desc' },
    ...cursorArgs(params.cursor, params.limit),
    include: pickupInclude,
  });

  const { items, nextCursor } = toPage(rows, params.limit);
  return { pickups: items, nextCursor };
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
  const pickup = await prisma.pickupRequest.findUnique({
    where: { id },
    select: { id: true, status: true },
  });

  if (!pickup) {
    throw new HttpError(404, 'Permintaan penjemputan tidak ditemukan');
  }

  // Validasi transisi status agar alur tidak melompat (PENDING → SCHEDULED → COMPLETED).
  if (input.status && input.status !== pickup.status) {
    if (!PICKUP_TRANSITIONS[pickup.status].includes(input.status)) {
      throw new HttpError(
        400,
        `Status tidak dapat diubah dari ${pickup.status} ke ${input.status}`,
      );
    }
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
