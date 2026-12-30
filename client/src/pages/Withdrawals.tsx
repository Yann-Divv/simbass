import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpFromLine } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { formatDateTime, rupiah } from '../lib/format';
import type { Withdrawal, WithdrawalStatus } from '../lib/types';
import { useAuth } from '../context/AuthContext';

const PAGE_SIZE = 20;

const STATUS_STYLE: Record<WithdrawalStatus, string> = {
  PAID: 'bg-green-100 text-green-700',
  APPROVED: 'bg-blue-100 text-blue-700',
  PENDING: 'bg-amber-100 text-amber-700',
  REJECTED: 'bg-red-100 text-red-700',
  CANCELLED: 'bg-gray-200 text-gray-600',
};

export default function Withdrawals() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createdCode = searchParams.get('created');
  const isOfficer = user?.role === 'PETUGAS' || user?.role === 'ADMIN';
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleCancel(withdrawal: Withdrawal) {
    if (
      !window.confirm(`Batalkan penarikan ${withdrawal.code}? Saldo akan dikembalikan ke nasabah.`)
    ) {
      return;
    }
    setBusyId(withdrawal.id);
    setActionError(null);
    try {
      const { data } = await api.post<{ withdrawal: Withdrawal }>(
        `/withdrawals/${withdrawal.id}/cancel`,
      );
      setWithdrawals((prev) =>
        prev.map((item) => (item.id === withdrawal.id ? data.withdrawal : item)),
      );
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Gagal membatalkan penarikan.'));
    } finally {
      setBusyId(null);
    }
  }

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{ withdrawals: Withdrawal[]; nextCursor: string | null }>(
          '/withdrawals',
          { params: { limit: PAGE_SIZE } },
        );
        if (!active) return;
        setWithdrawals(data.withdrawals);
        setNextCursor(data.nextCursor);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat daftar penarikan.'));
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
      const { data } = await api.get<{ withdrawals: Withdrawal[]; nextCursor: string | null }>(
        '/withdrawals',
        { params: { cursor: nextCursor, limit: PAGE_SIZE } },
      );
      setWithdrawals((prev) => [...prev, ...data.withdrawals]);
      setNextCursor(data.nextCursor);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat lebih banyak penarikan.'));
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <AppShell
      title="Penarikan Saldo"
      subtitle={isOfficer ? 'Catat dan pantau penarikan nasabah' : 'Riwayat penarikan saldo Anda'}
    >
      {isOfficer && (
        <div className="mb-6 flex justify-end">
          <Link
            to="/withdrawals/new"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-green-500 to-blue-500 text-white px-5 py-2.5 rounded-full font-semibold shadow hover:shadow-lg transition-shadow"
          >
            <ArrowUpFromLine className="h-4 w-4" />
            Penarikan Baru
          </Link>
        </div>
      )}

      {createdCode && (
        <p className="mb-6 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
          Penarikan <span className="font-semibold">{createdCode}</span> berhasil dicatat.
        </p>
      )}

      {loading && <p className="text-gray-500">Memuat daftar penarikan...</p>}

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

      {!loading && !error && withdrawals.length === 0 && (
        <div className="bg-white rounded-2xl shadow p-6 text-gray-500">
          Belum ada penarikan tercatat.
        </div>
      )}

      <div className="space-y-3">
        {withdrawals.map((withdrawal) => (
          <div
            key={withdrawal.id}
            className="bg-white rounded-2xl shadow p-4 flex items-start justify-between gap-4"
          >
            <div>
              <p className="font-semibold text-gray-800">{withdrawal.code}</p>
              <p className="text-xs text-gray-400">
                {formatDateTime(withdrawal.createdAt)}
                {isOfficer && ` \u00b7 ${withdrawal.user.name}`}
              </p>
              {withdrawal.method && (
                <p className="text-xs text-gray-500 mt-1">Metode: {withdrawal.method}</p>
              )}
              {withdrawal.note && (
                <p className="text-sm text-gray-500 italic mt-1">Catatan: {withdrawal.note}</p>
              )}
            </div>
            <div className="text-right">
              <p className="font-semibold text-red-600">-{rupiah.format(withdrawal.amount)}</p>
              <span
                className={`inline-block mt-1 text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLE[withdrawal.status]}`}
              >
                {withdrawal.status}
              </span>
              {isOfficer && withdrawal.status === 'PAID' && (
                <div>
                  <button
                    type="button"
                    onClick={() => handleCancel(withdrawal)}
                    disabled={busyId === withdrawal.id}
                    className="mt-1 text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                  >
                    {busyId === withdrawal.id ? 'Membatalkan...' : 'Batalkan'}
                  </button>
                </div>
              )}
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
