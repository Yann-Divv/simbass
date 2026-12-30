import { useEffect, useState } from 'react';
import { Coins } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { formatDateTime } from '../lib/format';
import type { PointEntry, UserPoints } from '../lib/types';

const PAGE_SIZE = 20;

export default function Points() {
  const [user, setUser] = useState<UserPoints | null>(null);
  const [entries, setEntries] = useState<PointEntry[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{
          user: UserPoints;
          entries: PointEntry[];
          nextCursor: string | null;
        }>('/points', { params: { limit: PAGE_SIZE } });
        if (!active) return;
        setUser(data.user);
        setEntries(data.entries);
        setNextCursor(data.nextCursor);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat riwayat poin.'));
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
      const { data } = await api.get<{ entries: PointEntry[]; nextCursor: string | null }>(
        '/points',
        { params: { cursor: nextCursor, limit: PAGE_SIZE } },
      );
      setEntries((prev) => [...prev, ...data.entries]);
      setNextCursor(data.nextCursor);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat lebih banyak riwayat poin.'));
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <AppShell title="Poin Reward" subtitle={user ? `Total poin Anda: ${user.points}` : undefined}>
      <div className="bg-white rounded-2xl shadow p-6 mb-6 flex items-center gap-4">
        <div className="bg-gradient-to-r from-amber-400 to-yellow-500 p-3 rounded-xl">
          <Coins className="h-7 w-7 text-white" />
        </div>
        <div>
          <p className="text-gray-500 text-sm">Total poin</p>
          <p className="text-3xl font-bold text-amber-500">{user?.points ?? 0}</p>
          <p className="text-gray-400 text-xs mt-1">
            Poin diperoleh otomatis dari setiap setoran (1 poin per Rp1.000).
          </p>
        </div>
      </div>

      {loading && <p className="text-gray-500">Memuat riwayat poin...</p>}
      {error && (
        <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {!loading && !error && entries.length === 0 && (
        <div className="bg-white rounded-2xl shadow p-6 text-gray-500">
          Belum ada poin. Poin akan bertambah setelah petugas mencatat setoran sampah Anda.
        </div>
      )}

      <div className="space-y-3">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="bg-white rounded-2xl shadow p-4 flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-medium text-gray-800">{entry.description ?? 'Poin reward'}</p>
              <p className="text-xs text-gray-400">{formatDateTime(entry.createdAt)}</p>
            </div>
            <div className="text-right">
              <p
                className={`font-semibold ${entry.amount >= 0 ? 'text-amber-500' : 'text-red-600'}`}
              >
                {entry.amount >= 0 ? '+' : ''}
                {entry.amount} poin
              </p>
              <p className="text-xs text-gray-400">Saldo poin: {entry.balanceAfter}</p>
            </div>
          </div>
        ))}
      </div>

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
