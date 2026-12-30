import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { formatDateTime, formatWeight, rupiah } from '../lib/format';
import type { Deposit, DepositStatus } from '../lib/types';
import { useAuth } from '../context/AuthContext';

const PAGE_SIZE = 20;

const STATUS_STYLE: Record<DepositStatus, string> = {
  COMPLETED: 'bg-green-100 text-green-700',
  PENDING: 'bg-amber-100 text-amber-700',
  CANCELLED: 'bg-gray-200 text-gray-600',
};

export default function Deposits() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createdCode = searchParams.get('created');
  const isOfficer = user?.role === 'PETUGAS' || user?.role === 'ADMIN';
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleCancel(deposit: Deposit) {
    if (
      !window.confirm(
        `Batalkan setoran ${deposit.code}? Saldo dan poin nasabah akan ditarik kembali.`,
      )
    ) {
      return;
    }
    setBusyId(deposit.id);
    setActionError(null);
    try {
      const { data } = await api.post<{ deposit: Deposit }>(`/deposits/${deposit.id}/cancel`);
      setDeposits((prev) => prev.map((item) => (item.id === deposit.id ? data.deposit : item)));
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Gagal membatalkan setoran.'));
    } finally {
      setBusyId(null);
    }
  }

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{ deposits: Deposit[]; nextCursor: string | null }>(
          '/deposits',
          { params: { limit: PAGE_SIZE } },
        );
        if (!active) return;
        setDeposits(data.deposits);
        setNextCursor(data.nextCursor);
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

  async function handleLoadMore() {
    if (!nextCursor) return;
    setLoadingMore(true);
    setError(null);
    try {
      const { data } = await api.get<{ deposits: Deposit[]; nextCursor: string | null }>(
        '/deposits',
        { params: { cursor: nextCursor, limit: PAGE_SIZE } },
      );
      setDeposits((prev) => [...prev, ...data.deposits]);
      setNextCursor(data.nextCursor);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat lebih banyak setoran.'));
    } finally {
      setLoadingMore(false);
    }
  }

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
        <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {actionError && (
        <p role="alert" className="mb-6 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
          {actionError}
        </p>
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
              <div className="flex flex-col items-end gap-2">
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLE[deposit.status]}`}
                >
                  {deposit.status}
                </span>
                {isOfficer && deposit.status === 'COMPLETED' && (
                  <button
                    type="button"
                    onClick={() => handleCancel(deposit)}
                    disabled={busyId === deposit.id}
                    className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                  >
                    {busyId === deposit.id ? 'Membatalkan...' : 'Batalkan'}
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-600">
              <span>
                Berat: <span className="font-medium">{formatWeight(deposit.totalWeight)}</span>
              </span>
              <span>
                Nilai:{' '}
                <span className="font-medium text-green-600">
                  {rupiah.format(deposit.totalAmount)}
                </span>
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
                    <span className="font-medium text-gray-800">
                      {rupiah.format(item.subtotal)}
                    </span>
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
