import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { formatDateTime, rupiah } from '../lib/format';
import type { LedgerEntry, UserBalance } from '../lib/types';

export default function Ledger() {
  const [user, setUser] = useState<UserBalance | null>(null);
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{ user: UserBalance; entries: LedgerEntry[] }>('/ledger');
        if (!active) return;
        setUser(data.user);
        setEntries(data.entries);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat riwayat saldo.'));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell
      title="Saldo & Riwayat"
      subtitle={user ? `Saldo saat ini: ${rupiah.format(user.balance)}` : undefined}
    >
      {loading && <p className="text-gray-500">Memuat riwayat saldo...</p>}

      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

      {!loading && !error && entries.length === 0 && (
        <div className="bg-white rounded-2xl shadow p-6 text-gray-500">
          Belum ada transaksi. Saldo akan bertambah setelah petugas mencatat setoran sampah Anda.
        </div>
      )}

      <div className="space-y-3">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="bg-white rounded-2xl shadow p-4 flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-medium text-gray-800">{entry.description ?? entry.type}</p>
              <p className="text-xs text-gray-400">
                {formatDateTime(entry.createdAt)} &middot; {entry.type}
              </p>
            </div>
            <div className="text-right">
              <p
                className={`font-semibold ${
                  entry.amount >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {entry.amount >= 0 ? '+' : ''}
                {rupiah.format(entry.amount)}
              </p>
              <p className="text-xs text-gray-400">
                Saldo: {rupiah.format(entry.balanceAfter)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
