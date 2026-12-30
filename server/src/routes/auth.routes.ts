import { Router, type CookieOptions, type Response } from 'express';
import type { Role } from '@prisma/client';
import { env } from '../config/env.js';
import { loginSchema, registerSchema } from '../schemas/auth.schema.js';
import {
  authenticateUser,
  getPublicUserById,
  registerUser,
} from '../services/auth.service.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../lib/tokens.js';
import { requireAuth } from '../middlewares/auth.js';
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

authRouter.post('/register', async (req, res) => {
  const input = registerSchema.parse(req.body);
  const user = await registerUser(input);
  const { accessToken, refreshToken } = issueTokens(user);

  setRefreshCookie(res, refreshToken);
  res.status(201).json({ user, accessToken });
});

authRouter.post('/login', async (req, res) => {
  const input = loginSchema.parse(req.body);
  const user = await authenticateUser(input);
  const { accessToken, refreshToken } = issueTokens(user);

  setRefreshCookie(res, refreshToken);
  res.json({ user, accessToken });
});

authRouter.post('/refresh', async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) {
    throw new HttpError(401, 'Sesi tidak ditemukan');
  }

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw new HttpError(401, 'Sesi tidak valid atau kedaluwarsa');
  }

  const user = await getPublicUserById(payload.sub);
  const { accessToken, refreshToken } = issueTokens(user);

  setRefreshCookie(res, refreshToken);
  res.json({ user, accessToken });
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie(REFRESH_COOKIE, baseCookieOptions);
  res.json({ success: true });
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const user = await getPublicUserById(req.user!.id);
  res.json({ user });
});
