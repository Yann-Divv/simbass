import type { NextFunction, Request, Response } from 'express';
import type { Role } from '@prisma/client';
import { verifyAccessToken } from '../lib/tokens.js';
import { HttpError } from '../utils/httpError.js';

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    throw new HttpError(401, 'Token autentikasi tidak ditemukan');
  }

  try {
    const payload = verifyAccessToken(header.slice(7));
    req.user = { id: payload.sub, email: payload.email, role: payload.role };
    next();
  } catch {
    throw new HttpError(401, 'Token tidak valid atau kedaluwarsa');
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new HttpError(401, 'Belum terautentikasi');
    }
    if (!roles.includes(req.user.role)) {
      throw new HttpError(403, 'Akses ditolak: role tidak diizinkan');
    }
    next();
  };
}
