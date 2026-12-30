import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import type { PickupRequest, UserSummary } from '../lib/types';
import { useAuth } from '../context/AuthContext';

export default function PickupNew() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isOfficer = user?.role === 'PETUGAS' || user?.role === 'ADMIN';

  const [nasabah, setNasabah] = useState<UserSummary[]>([]);
  const [userId, setUserId] = useState('');
  const [address, setAddress] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOfficer) return;
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{ users: UserSummary[] }>('/users', {
          params: { role: 'NASABAH', limit: 100 },
        });
        if (active) setNasabah(data.users);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat data nasabah.'));
      }
    })();

    return () => {
      active = false;
    };
  }, [isOfficer]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (isOfficer && !userId) {
      setError('Nasabah wajib dipilih.');
      return;
    }
    if (!address.trim()) {
      setError('Alamat penjemputan wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post<{ pickup: PickupRequest }>('/pickups', {
        ...(isOfficer ? { userId } : {}),
        address: address.trim(),
        ...(scheduledAt ? { scheduledAt: new Date(scheduledAt).toISOString() } : {}),
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      navigate(`/pickups?created=${data.pickup.code}`, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengajukan penjemputan.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell
      title="Ajukan Penjemputan"
      subtitle="Minta penjemputan sampah ke lokasi Anda"
      tone="dark"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="bg-white rounded-2xl shadow p-5 space-y-4">
          {isOfficer && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nasabah</label>
              <select
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
              >
                <option value="">Pilih nasabah...</option>
                {nasabah.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} &middot; {item.email}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Alamat penjemputan
            </label>
            <textarea
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              rows={2}
              maxLength={300}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
              placeholder="Misal: Jl. Melati No. 10, RT 02/RW 05"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Waktu yang diinginkan (opsional)
            </label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(event) => setScheduledAt(event.target.value)}
              className="w-full sm:w-64 rounded-xl border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
            />
            <p className="text-xs text-gray-400 mt-1">
              Petugas akan mengonfirmasi jadwal penjemputan.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Catatan (opsional)
            </label>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={2}
              maxLength={300}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
              placeholder="Misal: sampah kardus dan botol plastik"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-6 py-2.5 rounded-full font-semibold shadow hover:shadow-lg transition-shadow disabled:opacity-60"
          >
            {submitting ? 'Mengirim...' : 'Ajukan Penjemputan'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/pickups')}
            className="px-6 py-2.5 rounded-full font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            Batal
          </button>
        </div>
      </form>
    </AppShell>
  );
}
