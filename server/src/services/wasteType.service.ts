import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import type { CreateWasteTypeInput, UpdateWasteTypeInput } from '../schemas/wasteType.schema.js';

export async function createWasteType(input: CreateWasteTypeInput) {
  const existing = await prisma.wasteType.findUnique({ where: { name: input.name } });
  if (existing) {
    throw new HttpError(409, 'Jenis sampah dengan nama tersebut sudah ada');
  }

  return prisma.wasteType.create({
    data: {
      name: input.name,
      pricePerKg: input.pricePerKg,
      unit: input.unit ?? 'kg',
      isActive: input.isActive ?? true,
    },
  });
}

export async function updateWasteType(id: string, input: UpdateWasteTypeInput) {
  const wasteType = await prisma.wasteType.findUnique({ where: { id } });
  if (!wasteType) {
    throw new HttpError(404, 'Jenis sampah tidak ditemukan');
  }

  if (input.name && input.name !== wasteType.name) {
    const duplicate = await prisma.wasteType.findUnique({ where: { name: input.name } });
    if (duplicate) {
      throw new HttpError(409, 'Jenis sampah dengan nama tersebut sudah ada');
    }
  }

  return prisma.wasteType.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.pricePerKg !== undefined ? { pricePerKg: input.pricePerKg } : {}),
      ...(input.unit !== undefined ? { unit: input.unit } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });
}
