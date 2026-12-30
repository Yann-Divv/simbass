import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { prismaErrorCode } from '../utils/dbError.js';
import { logger } from '../lib/logger.js';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        status: 400,
        message: 'Validasi gagal',
        details: err.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
    });
    return;
  }

  // Petakan error Prisma yang umum agar tidak bocor sebagai 500.
  const prismaCode = prismaErrorCode(err);
  if (prismaCode === 'P2002') {
    logger.warn({ err }, 'unique constraint violation');
    res.status(409).json({
      error: { status: 409, message: 'Data sudah ada (duplikat)' },
    });
    return;
  }
  if (prismaCode === 'P2025') {
    res.status(404).json({
      error: { status: 404, message: 'Data tidak ditemukan' },
    });
    return;
  }

  const statusCode = (err as { statusCode?: number })?.statusCode ?? 500;
  const message = err instanceof Error ? err.message : 'Internal Server Error';

  if (statusCode >= 500) {
    logger.error({ err }, 'unhandled error');
  }

  res.status(statusCode).json({
    error: { status: statusCode, message },
  });
}
