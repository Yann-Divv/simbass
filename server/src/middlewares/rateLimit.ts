import rateLimit from 'express-rate-limit';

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
