import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { formatDateTime, rupiah } from '../lib/format';
import type { UserSummary } from '../lib/types';

interface NasabahRow extends UserSummary {
  createdAt: string;
}

const PAGE_SIZE = 20;

export default function Nasabah() {
  const [users, setUsers] = useState<NasabahRow[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{ users: NasabahRow[]; nextCursor: string | null }>(
          '/users',
          { params: { role: 'NASABAH', limit: PAGE_SIZE } },
        );
        if (!active) return;
        setUsers(data.users);
        setNextCursor(data.nextCursor);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat data nasabah.'));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  async function handleLoadMore() {
    if (!nextCursor) return;
    setLoadingMore(true);
    setError(null);
    try {
      const { data } = await api.get<{ users: NasabahRow[]; nextCursor: string | null }>('/users', {
        params: { role: 'NASABAH', cursor: nextCursor, limit: PAGE_SIZE },
      });
      setUsers((prev) => [...prev, ...data.users]);
      setNextCursor(data.nextCursor);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat lebih banyak data nasabah.'));
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <AppShell title="Data Nasabah" subtitle={`${users.length} nasabah ditampilkan`} tone="dark">
      {loading && <p className="text-gray-500">Memuat data nasabah...</p>}

      {error && (
        <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {!loading && !error && users.length === 0 && (
        <div className="bg-white rounded-2xl shadow p-6 text-gray-500">Belum ada nasabah.</div>
      )}

      {users.length > 0 && (
        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Nama</th>
                  <th className="px-4 py-3 font-medium">Kontak</th>
                  <th className="px-4 py-3 font-medium text-right">Saldo</th>
                  <th className="px-4 py-3 font-medium">Terdaftar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{item.name}</td>
                    <td className="px-4 py-3 text-gray-600">
                      <div>{item.email}</div>
                      {item.phone && <div className="text-xs text-gray-400">{item.phone}</div>}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-green-600">
                      {rupiah.format(item.balance)}
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {formatDateTime(item.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {nextCursor && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="px-5 py-2.5 rounded-full font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 disabled:opacity-50 transition-colors"
          >
            {loadingMore ? 'Memuat...' : 'Muat lebih banyak'}
          </button>
        </div>
      )}
    </AppShell>
  );
}
