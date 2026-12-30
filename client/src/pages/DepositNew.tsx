import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { rupiah } from '../lib/format';
import type { Deposit, UserSummary, WasteType } from '../lib/types';

interface ItemRow {
  key: number;
  wasteTypeId: string;
  weight: string;
}

let rowCounter = 0;
const newRow = (): ItemRow => ({ key: ++rowCounter, wasteTypeId: '', weight: '' });

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

export default function DepositNew() {
  const navigate = useNavigate();
  const [nasabah, setNasabah] = useState<UserSummary[]>([]);
  const [wasteTypes, setWasteTypes] = useState<WasteType[]>([]);
  const [userId, setUserId] = useState('');
  const [note, setNote] = useState('');
  const [items, setItems] = useState<ItemRow[]>([newRow()]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const [usersRes, wasteRes] = await Promise.all([
          api.get<{ users: UserSummary[] }>('/users', {
            params: { role: 'NASABAH', limit: 100 },
          }),
          api.get<{ wasteTypes: WasteType[] }>('/waste-types'),
        ]);
        if (!active) return;
        setNasabah(usersRes.data.users);
        setWasteTypes(wasteRes.data.wasteTypes);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat data pendukung.'));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const wasteTypeMap = useMemo(
    () => new Map(wasteTypes.map((wasteType) => [wasteType.id, wasteType])),
    [wasteTypes],
  );

  const totals = useMemo(() => {
    let totalWeight = 0;
    let totalAmount = 0;

    const breakdown = items.map((row) => {
      const wasteType = wasteTypeMap.get(row.wasteTypeId);
      const weight = Number(row.weight);
      const valid = Boolean(wasteType) && Number.isFinite(weight) && weight > 0;
      const subtotal = valid ? Math.round(round2(weight) * wasteType!.pricePerKg) : 0;

      if (valid) {
        totalWeight += round2(weight);
        totalAmount += subtotal;
      }

      return { subtotal, valid };
    });

    return { breakdown, totalWeight: round2(totalWeight), totalAmount };
  }, [items, wasteTypeMap]);

  function updateRow(key: number, patch: Partial<ItemRow>) {
    setItems((rows) => rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function addRow() {
    setItems((rows) => [...rows, newRow()]);
  }

  function removeRow(key: number) {
    setItems((rows) => (rows.length === 1 ? rows : rows.filter((row) => row.key !== key)));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!userId) {
      setError('Nasabah wajib dipilih.');
      return;
    }
    if (!totals.breakdown.some((item) => item.valid)) {
      setError('Isi minimal satu jenis sampah dengan berat yang valid.');
      return;
    }

    const payload = {
      userId,
      note: note.trim() || undefined,
      items: items
        .filter((row) => row.wasteTypeId && Number(row.weight) > 0)
        .map((row) => ({ wasteTypeId: row.wasteTypeId, weight: Number(row.weight) })),
    };

    setSubmitting(true);
    try {
      const { data } = await api.post<{ deposit: Deposit }>('/deposits', payload);
      navigate(`/deposits?created=${data.deposit.code}`, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menyimpan setoran.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell title="Setoran Baru" subtitle="Catat setoran sampah untuk nasabah" tone="dark">
      {loading && <p className="text-gray-500">Memuat data...</p>}

      {!loading && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="bg-white rounded-2xl shadow p-5 space-y-4">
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
              {nasabah.length === 0 && (
                <p className="text-xs text-amber-600 mt-1">Belum ada nasabah terdaftar.</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-800">Jenis Sampah</h2>
              <button
                type="button"
                onClick={addRow}
                className="inline-flex items-center gap-1 text-sm font-medium text-green-600 hover:text-green-700"
              >
                <Plus className="h-4 w-4" />
                Tambah baris
              </button>
            </div>

            {items.map((row, index) => {
              const wasteType = wasteTypeMap.get(row.wasteTypeId);
              const subtotal = totals.breakdown[index]?.subtotal ?? 0;

              return (
                <div key={row.key} className="flex flex-col sm:flex-row gap-3 sm:items-end">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Jenis sampah
                    </label>
                    <select
                      value={row.wasteTypeId}
                      onChange={(event) => updateRow(row.key, { wasteTypeId: event.target.value })}
                      className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
                    >
                      <option value="">Pilih jenis...</option>
                      {wasteTypes.map((wasteType) => (
                        <option
                          key={wasteType.id}
                          value={wasteType.id}
                          disabled={!wasteType.isActive}
                        >
                          {wasteType.name} &middot; {rupiah.format(wasteType.pricePerKg)}/kg
                          {!wasteType.isActive ? ' (nonaktif)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-full sm:w-32">
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Berat (kg)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={row.weight}
                      onChange={(event) => updateRow(row.key, { weight: event.target.value })}
                      className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
                      placeholder="0"
                    />
                  </div>

                  <div className="w-full sm:w-36 text-sm">
                    <span className="block text-xs font-medium text-gray-500 mb-1">Subtotal</span>
                    <span className="block py-2 font-medium text-gray-800">
                      {wasteType ? rupiah.format(subtotal) : '-'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeRow(row.key)}
                    disabled={items.length === 1}
                    className="self-start sm:self-auto p-2 text-gray-400 hover:text-red-600 disabled:opacity-30"
                    aria-label="Hapus baris"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-2xl shadow p-5 space-y-4">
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
                placeholder="Misal: setoran rutin mingguan"
              />
            </div>

            <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Total berat:{' '}
                <span className="font-medium text-gray-800">{totals.totalWeight} kg</span>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">Total nilai</p>
                <p className="text-2xl font-bold text-green-600">
                  {rupiah.format(totals.totalAmount)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-6 py-2.5 rounded-full font-semibold shadow hover:shadow-lg transition-shadow disabled:opacity-60"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Setoran'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/deposits')}
              className="px-6 py-2.5 rounded-full font-medium text-gray-600 hover:bg-gray-100 transition-colors"
            >
              Batal
            </button>
          </div>
        </form>
      )}
    </AppShell>
  );
}
