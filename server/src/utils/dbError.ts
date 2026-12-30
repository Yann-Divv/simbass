/**
 * Helper untuk mengenali error Prisma secara struktural (tanpa mengimpor kelas
 * runtime yang bisa berbeda antar versi Prisma).
 */
export function prismaErrorCode(err: unknown): string | undefined {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = (err as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

/** Mengambil daftar field dari meta.target error P2002 (mis. ['email']). */
function uniqueTargetFields(err: unknown): string[] {
  const target = (err as { meta?: { target?: unknown } }).meta?.target;
  if (Array.isArray(target)) return target.map(String);
  if (typeof target === 'string') return [target];
  return [];
}

/**
 * Apakah error merupakan pelanggaran constraint unik (Prisma P2002).
 * Bila `field` diberikan, hanya cocok untuk kolom tersebut.
 */
export function isUniqueViolation(err: unknown, field?: string): boolean {
  if (prismaErrorCode(err) !== 'P2002') return false;
  if (!field) return true;
  return uniqueTargetFields(err).includes(field);
}
