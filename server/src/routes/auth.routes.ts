import { Router, type CookieOptions, type Response } from 'express';
import type { Role } from '@prisma/client';
import { env } from '../config/env.js';
import { loginSchema, registerSchema } from '../schemas/auth.schema.js';
import { authenticateUser, getPublicUserById, registerUser } from '../services/auth.service.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../lib/tokens.js';
import {
  consumeRefreshToken,
  revokeRefreshToken,
  storeRefreshToken,
} from '../services/refreshToken.service.js';
import { requireAuth } from '../middlewares/auth.js';
import {
  assertLoginAllowed,
  authRateLimiter,
  clearLoginFailures,
  registerLoginFailure,
} from '../middlewares/rateLimit.js';
import { HttpError } from '../utils/httpError.js';

export const authRouter = Router();

const REFRESH_COOKIE = 'refresh_token';
const REFRESH_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth',
};

function issueTokens(user: { id: string; email: string; role: Role }) {
  return {
    accessToken: signAccessToken({ sub: user.id, email: user.email, role: user.role }),
    refreshToken: signRefreshToken({ sub: user.id }),
  };
}

function setRefreshCookie(res: Response, token: string) {
  res.cookie(REFRESH_COOKIE, token, { ...baseCookieOptions, maxAge: REFRESH_MAX_AGE_MS });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie(REFRESH_COOKIE, baseCookieOptions);
}

authRouter.post('/register', authRateLimiter, async (req, res) => {
  const input = registerSchema.parse(req.body);
  const user = await registerUser(input);
  const { accessToken, refreshToken } = issueTokens(user);

  await storeRefreshToken(user.id, refreshToken);
  setRefreshCookie(res, refreshToken);
  res.status(201).json({ user, accessToken });
});

authRouter.post('/login', authRateLimiter, async (req, res) => {
  const input = loginSchema.parse(req.body);

  // Tolak lebih awal bila akun sedang terkunci akibat kegagalan beruntun.
  assertLoginAllowed(input.email);

  const user = await authenticateUser(input).catch((err: unknown) => {
    if (err instanceof HttpError && err.statusCode === 401) {
      registerLoginFailure(input.email);
    }
    throw err;
  });
  clearLoginFailures(input.email);

  const { accessToken, refreshToken } = issueTokens(user);

  await storeRefreshToken(user.id, refreshToken);
  setRefreshCookie(res, refreshToken);
  res.json({ user, accessToken });
});

authRouter.post('/refresh', async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) {
    throw new HttpError(401, 'Sesi tidak ditemukan');
  }

  try {
    verifyRefreshToken(token);
  } catch {
    clearRefreshCookie(res);
    throw new HttpError(401, 'Sesi tidak valid atau kedaluwarsa');
  }

  // Rotasi token: token lama dicabut, token baru diterbitkan. Bila token yang
  // sudah dicabut dipakai ulang, seluruh sesi pengguna dicabut (deteksi reuse).
  const result = await consumeRefreshToken(token);
  if (result.status !== 'ok') {
    clearRefreshCookie(res);
    throw new HttpError(401, 'Sesi tidak valid, silakan masuk kembali');
  }

  const user = await getPublicUserById(result.userId);
  const { accessToken, refreshToken } = issueTokens(user);

  await storeRefreshToken(user.id, refreshToken);
  setRefreshCookie(res, refreshToken);
  res.json({ user, accessToken });
});

authRouter.post('/logout', async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) {
    await revokeRefreshToken(token);
  }

  clearRefreshCookie(res);
  res.json({ success: true });
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const user = await getPublicUserById(req.user!.id);
  res.json({ user });
});
