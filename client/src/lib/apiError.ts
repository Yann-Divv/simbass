import axios from 'axios';

interface ApiErrorBody {
  error?: {
    message?: string;
    details?: { path: string; message: string }[];
  };
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Terjadi kesalahan. Silakan coba lagi.',
): string {
  if (axios.isAxiosError(error)) {
    const body = error.response?.data as ApiErrorBody | undefined;

    if (body?.error?.details?.length) {
      return body.error.details.map((detail) => detail.message).join(', ');
    }
    if (body?.error?.message) {
      return body.error.message;
    }
    if (!error.response) {
      return 'Tidak dapat terhubung ke server.';
    }
  }

  return fallback;
}
