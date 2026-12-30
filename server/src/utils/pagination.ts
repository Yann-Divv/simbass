import { z } from 'zod';

/** Skema query umum untuk cursor-based pagination. */
export const paginationQuerySchema = z.object({
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type Paginated<T> = { items: T[]; nextCursor: string | null };

/**
 * Argumen Prisma untuk cursor pagination. Mengambil `limit + 1` baris agar dapat
 * diketahui apakah masih ada data berikutnya.
 */
export function cursorArgs(cursor: string | undefined, limit: number) {
  return {
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  };
}

/** Memotong hasil `take: limit + 1` menjadi satu halaman + cursor berikutnya. */
export function toPage<T extends { id: string }>(rows: T[], limit: number): Paginated<T> {
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  return { items, nextCursor: hasMore ? items[items.length - 1]!.id : null };
}
