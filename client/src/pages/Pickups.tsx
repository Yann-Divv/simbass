import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { formatDateTime, toDateTimeInput } from '../lib/format';
import type { PickupRequest, PickupStatus } from '../lib/types';
import { useAuth } from '../context/AuthContext';

const STATUS_STYLE: Record<PickupStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  SCHEDULED: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-gray-200 text-gray-600',
};

const STATUS_OPTIONS: PickupStatus[] = ['PENDING', 'SCHEDULED', 'COMPLETED', 'CANCELLED'];

const PAGE_SIZE = 20;

export default function Pickups() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [pickups, setPickups] = useState<PickupRequest[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const createdCode = searchParams.get('created');
  const isOfficer = user?.role === 'PETUGAS' || user?.role === 'ADMIN';

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{ pickups: PickupRequest[]; nextCursor: string | null }>(
          '/pickups',
          { params: { limit: PAGE_SIZE } },
        );
        if (!active) return;
        setPickups(data.pickups);
        setNextCursor(data.nextCursor);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat permintaan penjemputan.'));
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
      const { data } = await api.get<{ pickups: PickupRequest[]; nextCursor: string | null }>(
        '/pickups',
        { params: { cursor: nextCursor, limit: PAGE_SIZE } },
      );
      setPickups((prev) => [...prev, ...data.pickups]);
      setNextCursor(data.nextCursor);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat lebih banyak penjemputan.'));
    } finally {
      setLoadingMore(false);
    }
  }

  async function patchPickup(id: string, body: { status?: PickupStatus; scheduledAt?: string }) {
    setBusyId(id);
    setError(null);
    try {
      const { data } = await api.patch<{ pickup: PickupRequest }>(`/pickups/${id}`, body);
      setPickups((list) => list.map((item) => (item.id === id ? data.pickup : item)));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memperbarui penjemputan.'));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AppShell
      title="Permintaan Penjemputan"
      subtitle={
        isOfficer ? 'Kelola jadwal & status penjemputan' : 'Ajukan dan pantau penjemputan sampah'
      }
    >
      <div className="mb-6 flex justify-end">
        <Link
          to="/pickups/new"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-green-500 to-blue-500 text-white px-5 py-2.5 rounded-full font-semibold shadow hover:shadow-lg transition-shadow"
        >
          <Plus className="h-4 w-4" />
          Ajukan Penjemputan
        </Link>
      </div>

      {loading && <p className="text-gray-500">Memuat permintaan penjemputan...</p>}

      {createdCode && (
        <p className="mb-6 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
          Permintaan <span className="font-semibold">{createdCode}</span> berhasil diajukan.
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {!loading && !error && pickups.length === 0 && (
        <div className="bg-white rounded-2xl shadow p-6 text-gray-500">
          Belum ada permintaan penjemputan.
        </div>
      )}

      <div className="space-y-3">
        {pickups.map((pickup) => (
          <div key={pickup.id} className="bg-white rounded-2xl shadow p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-gray-800">{pickup.code}</p>
                <p className="text-xs text-gray-400">
                  Diajukan {formatDateTime(pickup.createdAt)}
                  {isOfficer && ` \u00b7 ${pickup.user.name}`}
                </p>
                <p className="text-sm text-gray-600 mt-2">{pickup.address}</p>
                {pickup.user.phone && isOfficer && (
                  <p className="text-xs text-gray-400 mt-0.5">Telp: {pickup.user.phone}</p>
                )}
                {pickup.scheduledAt && (
                  <p className="text-xs text-blue-600 mt-1">
                    Jadwal: {formatDateTime(pickup.scheduledAt)}
                  </p>
                )}
                {pickup.note && (
                  <p className="text-sm text-gray-500 italic mt-1">Catatan: {pickup.note}</p>
                )}
              </div>
              <span
                className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLE[pickup.status]}`}
              >
                {pickup.status}
              </span>
            </div>

            {isOfficer && (
              <div className="mt-4 border-t border-gray-100 pt-3 flex flex-col sm:flex-row gap-3 sm:items-end">
                <div className="sm:w-44">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                  <select
                    value={pickup.status}
                    disabled={busyId === pickup.id}
                    onChange={(event) =>
                      patchPickup(pickup.id, { status: event.target.value as PickupStatus })
                    }
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none disabled:opacity-60"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:w-56">
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    Jadwal penjemputan
                  </label>
                  <input
                    type="datetime-local"
                    value={toDateTimeInput(pickup.scheduledAt)}
                    disabled={busyId === pickup.id}
                    onChange={(event) => {
                      if (!event.target.value) return;
                      patchPickup(pickup.id, {
                        scheduledAt: new Date(event.target.value).toISOString(),
                      });
                    }}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none disabled:opacity-60"
                  />
                </div>
              </div>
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
