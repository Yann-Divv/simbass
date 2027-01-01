import rateLimit from 'express-rate-limit';
import { HttpError } from '../utils/httpError.js';

/**
 * Membatasi jumlah percobaan pada endpoint autentikasi (login/registrasi)
 * untuk mengurangi risiko serangan brute-force.
 */
export const authRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: { status: 429, message: 'Terlalu banyak percobaan. Silakan coba lagi nanti.' },
  },
});

/**
 * Penguncian per-akun: rate limiter di atas membatasi per-IP, sedangkan ini
 * membatasi per-email sehingga penyerang dengan banyak IP tetap tidak dapat
 * melakukan brute-force pada satu akun.
 */
const MAX_FAILED_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const LOCKOUT_MS = 15 * 60 * 1000;

interface AttemptRecord {
  failures: number;
  firstFailureAt: number;
  lockedUntil: number | null;
}

const loginAttempts = new Map<string, AttemptRecord>();

function normalizeKey(email: string): string {
  return email.trim().toLowerCase();
}

/** Melempar 429 bila akun sedang terkunci akibat percobaan gagal beruntun. */
export function assertLoginAllowed(email: string) {
  const key = normalizeKey(email);
  const record = loginAttempts.get(key);
  if (!record) return;

  const now = Date.now();
  if (record.lockedUntil && record.lockedUntil > now) {
    const seconds = Math.ceil((record.lockedUntil - now) / 1000);
    throw new HttpError(429, `Terlalu banyak percobaan gagal. Coba lagi dalam ${seconds} detik.`);
  }
  // Bersihkan catatan yang sudah kedaluwarsa (di luar jendela maupun kunci).
  if (record.lockedUntil && record.lockedUntil <= now) {
    loginAttempts.delete(key);
  } else if (now - record.firstFailureAt > ATTEMPT_WINDOW_MS) {
    loginAttempts.delete(key);
  }
}

/** Mencatat percobaan login gagal; mengunci akun setelah melewati batas. */
export function registerLoginFailure(email: string) {
  const key = normalizeKey(email);
  const now = Date.now();
  const record = loginAttempts.get(key);

  if (!record || now - record.firstFailureAt > ATTEMPT_WINDOW_MS) {
    loginAttempts.set(key, { failures: 1, firstFailureAt: now, lockedUntil: null });
    return;
  }

  record.failures += 1;
  if (record.failures >= MAX_FAILED_ATTEMPTS) {
    record.lockedUntil = now + LOCKOUT_MS;
  }
}

/** Menghapus catatan percobaan gagal setelah login berhasil. */
export function clearLoginFailures(email: string) {
  loginAttempts.delete(normalizeKey(email));
}

// Sapu catatan kedaluwarsa secara berkala agar memori tidak menumpuk.
const sweep = setInterval(() => {
  const now = Date.now();
  for (const [key, record] of loginAttempts) {
    const expired =
      (record.lockedUntil !== null && record.lockedUntil <= now) ||
      now - record.firstFailureAt > ATTEMPT_WINDOW_MS;
    if (expired) loginAttempts.delete(key);
  }
}, 5 * 60 * 1000);
sweep.unref();
