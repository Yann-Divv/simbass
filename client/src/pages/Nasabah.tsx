import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { formatDateTime, rupiah } from '../lib/format';
import type { UserSummary } from '../lib/types';

interface NasabahRow extends UserSummary {
  createdAt: string;
}

export default function Nasabah() {
  const [users, setUsers] = useState<NasabahRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{ users: NasabahRow[] }>('/users', {
          params: { role: 'NASABAH' },
        });
        if (active) setUsers(data.users);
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

  return (
    <AppShell title="Data Nasabah" subtitle={`${users.length} nasabah terdaftar`} tone="dark">
      {loading && <p className="text-gray-500">Memuat data nasabah...</p>}

      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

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
    </AppShell>
  );
}
