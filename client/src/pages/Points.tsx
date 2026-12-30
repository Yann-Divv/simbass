import { useEffect, useState } from 'react';
import { Coins } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { formatDateTime } from '../lib/format';
import type { PointEntry, UserPoints } from '../lib/types';

export default function Points() {
  const [user, setUser] = useState<UserPoints | null>(null);
  const [entries, setEntries] = useState<PointEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{ user: UserPoints; entries: PointEntry[] }>('/points');
        if (!active) return;
        setUser(data.user);
        setEntries(data.entries);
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
      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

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
              <p className={`font-semibold ${entry.amount >= 0 ? 'text-amber-500' : 'text-red-600'}`}>
                {entry.amount >= 0 ? '+' : ''}
                {entry.amount} poin
              </p>
              <p className="text-xs text-gray-400">Saldo poin: {entry.balanceAfter}</p>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
