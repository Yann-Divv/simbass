import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { formatDateTime, formatWeight, rupiah } from '../lib/format';
import type { Deposit, DepositStatus } from '../lib/types';
import { useAuth } from '../context/AuthContext';

const STATUS_STYLE: Record<DepositStatus, string> = {
  COMPLETED: 'bg-green-100 text-green-700',
  PENDING: 'bg-amber-100 text-amber-700',
  CANCELLED: 'bg-gray-200 text-gray-600',
};

export default function Deposits() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const createdCode = searchParams.get('created');
  const isOfficer = user?.role === 'PETUGAS' || user?.role === 'ADMIN';

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{ deposits: Deposit[] }>('/deposits');
        if (!active) return;
        setDeposits(data.deposits);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat daftar setoran.'));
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
      title="Setoran Sampah"
      subtitle={isOfficer ? 'Catat dan pantau setoran nasabah' : 'Riwayat setoran sampah Anda'}
    >
      {isOfficer && (
        <div className="mb-6 flex justify-end">
          <Link
            to="/deposits/new"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-green-500 to-blue-500 text-white px-5 py-2.5 rounded-full font-semibold shadow hover:shadow-lg transition-shadow"
          >
            <Plus className="h-4 w-4" />
            Setoran Baru
          </Link>
        </div>
      )}

      {createdCode && (
        <p className="mb-6 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
          Setoran <span className="font-semibold">{createdCode}</span> berhasil dicatat.
        </p>
      )}

      {loading && <p className="text-gray-500">Memuat daftar setoran...</p>}

      {error && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
      )}

      {!loading && !error && deposits.length === 0 && (
        <div className="bg-white rounded-2xl shadow p-6 text-gray-500">
          Belum ada setoran tercatat.
        </div>
      )}

      <div className="space-y-3">
        {deposits.map((deposit) => (
          <div key={deposit.id} className="bg-white rounded-2xl shadow p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-gray-800">{deposit.code}</p>
                <p className="text-xs text-gray-400">
                  {formatDateTime(deposit.createdAt)}
                  {isOfficer && ` \u00b7 ${deposit.user.name}`}
                </p>
              </div>
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLE[deposit.status]}`}
              >
                {deposit.status}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-600">
              <span>
                Berat: <span className="font-medium">{formatWeight(deposit.totalWeight)}</span>
              </span>
              <span>
                Nilai: <span className="font-medium text-green-600">{rupiah.format(deposit.totalAmount)}</span>
              </span>
              {deposit.officer && <span>Petugas: {deposit.officer.name}</span>}
            </div>

            {deposit.items.length > 0 && (
              <ul className="mt-3 border-t border-gray-100 pt-3 space-y-1">
                {deposit.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between text-sm text-gray-600"
                  >
                    <span>
                      {item.wasteType.name} &middot; {formatWeight(item.weight)} @{' '}
                      {rupiah.format(item.pricePerKg)}/kg
                    </span>
                    <span className="font-medium text-gray-800">{rupiah.format(item.subtotal)}</span>
                  </li>
                ))}
              </ul>
            )}

            {deposit.note && (
              <p className="mt-3 text-sm text-gray-500 italic">Catatan: {deposit.note}</p>
            )}
          </div>
        ))}
      </div>
    </AppShell>
  );
}
