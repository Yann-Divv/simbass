import { randomBytes } from 'node:crypto';
import { isUniqueViolation } from './dbError.js';

/** Membuat kode transaksi, mis. `SET-20261231-9F3A1C7B`. */
export function generateCode(prefix: string): string {
  const now = new Date();
  const ymd = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('');
  const random = randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}-${ymd}-${random}`;
}

/**
 * Menjalankan `create` dengan kode unik yang dibuat dari CSPRNG.
 * Bila terjadi tabrakan kode (constraint unik pada kolom `code`), kode dibuat
 * ulang dan operasi diulang. Karena retry dilakukan pada level operasi (bukan
 * di dalam transaksi yang sudah gagal), pemanggilan `prisma.$transaction`
 * harus berada di dalam callback ini.
 */
export async function createWithUniqueCode<T>(
  prefix: string,
  create: (code: string) => Promise<T>,
  maxAttempts = 5,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      return await create(generateCode(prefix));
    } catch (err) {
      if (isUniqueViolation(err, 'code')) {
        lastError = err;
        continue;
      }
      throw err;
    }
  }
  throw lastError ?? new Error('Gagal membuat kode unik setelah beberapa percobaan');
}
