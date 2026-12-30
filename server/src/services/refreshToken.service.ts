import { createHash } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';

/** Menghitung SHA-256 dari token; hanya hash yang disimpan di database. */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Menentukan waktu kedaluwarsa dari klaim `exp` JWT (fallback 7 hari). */
function expiryOf(token: string): Date {
  const decoded = jwt.decode(token) as { exp?: number } | null;
  if (decoded?.exp) {
    return new Date(decoded.exp * 1000);
  }
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
}

/** Menyimpan refresh token (dalam bentuk hash) agar dapat divalidasi & dicabut. */
export async function storeRefreshToken(userId: string, token: string) {
  await prisma.refreshToken.create({
    data: { userId, tokenHash: hashToken(token), expiresAt: expiryOf(token) },
  });
}

export type ConsumeResult =
  { status: 'ok'; userId: string } | { status: 'invalid' } | { status: 'reused' };

/**
 * Memvalidasi sekaligus merotasi refresh token (rotation):
 * - token tidak dikenal di DB → `invalid`
 * - token sudah dicabut tetapi dipakai lagi → indikasi pencurian token (reuse),
 *   semua sesi pengguna dicabut lalu kembalikan `reused`
 * - token kedaluwarsa → `invalid`
 * - valid → token lama dicabut, kembalikan `ok` agar token baru diterbitkan
 */
export async function consumeRefreshToken(token: string): Promise<ConsumeResult> {
  const existing = await prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(token) } });

  if (!existing) {
    return { status: 'invalid' };
  }

  if (existing.revokedAt) {
    await revokeAllUserTokens(existing.userId);
    return { status: 'reused' };
  }

  if (existing.expiresAt.getTime() <= Date.now()) {
    return { status: 'invalid' };
  }

  await prisma.refreshToken.update({
    where: { id: existing.id },
    data: { revokedAt: new Date() },
  });

  return { status: 'ok', userId: existing.userId };
}

/** Mencabut satu refresh token (dipakai saat logout). */
export async function revokeRefreshToken(token: string) {
  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(token), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

/** Mencabut seluruh sesi aktif milik pengguna. */
export async function revokeAllUserTokens(userId: string) {
  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
