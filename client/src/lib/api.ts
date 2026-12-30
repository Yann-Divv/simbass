import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

// Instance axios terpusat. withCredentials agar cookie (refresh token) ikut terkirim.
export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// Access token disimpan di memori (bukan localStorage) untuk mengurangi risiko XSS.
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string | null> | null = null;

// Memakai axios polos (bukan instance `api`) agar tidak memicu interceptor berulang.
async function requestNewAccessToken(): Promise<string | null> {
  try {
    const { data } = await axios.post<{ accessToken: string }>(
      '/api/auth/refresh',
      {},
      { withCredentials: true },
    );
    setAccessToken(data.accessToken);
    return data.accessToken;
  } catch {
    setAccessToken(null);
    return null;
  }
}

// Saat access token kedaluwarsa (401), coba perbarui sekali lalu ulangi request.
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const url = original?.url ?? '';

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !url.startsWith('/auth/')
    ) {
      original._retry = true;

      if (!refreshPromise) {
        refreshPromise = requestNewAccessToken().finally(() => {
          refreshPromise = null;
        });
      }

      const token = await refreshPromise;
      if (token) {
        original.headers.set('Authorization', `Bearer ${token}`);
        return api(original);
      }
    }

    return Promise.reject(error);
  },
);
