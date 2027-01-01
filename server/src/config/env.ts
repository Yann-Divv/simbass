import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  // Jumlah hop reverse proxy yang dipercaya. Wajib diisi saat berjalan di
  // belakang nginx/load balancer agar IP asli klien (dan rate limit) benar.
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL wajib diisi'),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET minimal 32 karakter'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET minimal 32 karakter'),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL: z.string().default('7d'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Konfigurasi environment tidak valid:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

/**
 * Pengaman produksi: tolak konfigurasi yang tidak aman (secret default/lemah,
 * access & refresh sama) dan ingatkan bila trust proxy belum diset.
 */
if (env.NODE_ENV === 'production') {
  const weakPattern = /(change[_-]?me|secret|password|example|placeholder|default)/i;
  const problems: string[] = [];

  if (weakPattern.test(env.JWT_ACCESS_SECRET)) {
    problems.push('JWT_ACCESS_SECRET memakai nilai default/lemah');
  }
  if (weakPattern.test(env.JWT_REFRESH_SECRET)) {
    problems.push('JWT_REFRESH_SECRET memakai nilai default/lemah');
  }
  if (env.JWT_ACCESS_SECRET === env.JWT_REFRESH_SECRET) {
    problems.push('JWT_ACCESS_SECRET dan JWT_REFRESH_SECRET harus berbeda');
  }

  if (problems.length > 0) {
    console.error('Konfigurasi produksi tidak aman:');
    for (const problem of problems) {
      console.error(` - ${problem}`);
    }
    process.exit(1);
  }

  if (env.TRUST_PROXY === 0) {
    console.warn(
      'Peringatan: TRUST_PROXY=0 di produksi. Set TRUST_PROXY=1 bila berjalan di belakang reverse proxy.',
    );
  }
}
