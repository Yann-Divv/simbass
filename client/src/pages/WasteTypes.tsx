import { useEffect, useState } from 'react';
import { Pencil, Plus, Power } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { rupiah } from '../lib/format';
import type { WasteType } from '../lib/types';
import { useAuth } from '../context/AuthContext';

interface FormState {
  name: string;
  pricePerKg: string;
  unit: string;
  isActive: boolean;
}

const EMPTY_FORM: FormState = { name: '', pricePerKg: '', unit: 'kg', isActive: true };

export default function WasteTypes() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [wasteTypes, setWasteTypes] = useState<WasteType[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function load() {
    const { data } = await api.get<{ wasteTypes: WasteType[] }>('/waste-types');
    setWasteTypes(data.wasteTypes);
  }

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{ wasteTypes: WasteType[] }>('/waste-types');
        if (active) setWasteTypes(data.wasteTypes);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat jenis sampah.'));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  function startEdit(wasteType: WasteType) {
    setEditingId(wasteType.id);
    setForm({
      name: wasteType.name,
      pricePerKg: String(wasteType.pricePerKg),
      unit: wasteType.unit,
      isActive: wasteType.isActive,
    });
    setNotice(null);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!form.name.trim()) {
      setError('Nama jenis sampah wajib diisi.');
      return;
    }
    const price = Number(form.pricePerKg);
    if (!Number.isInteger(price) || price < 0) {
      setError('Harga per kg harus bilangan bulat tidak negatif.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      pricePerKg: price,
      unit: form.unit.trim() || 'kg',
      isActive: form.isActive,
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await api.patch(`/waste-types/${editingId}`, payload);
        setNotice(`Jenis sampah "${payload.name}" berhasil diperbarui.`);
      } else {
        await api.post('/waste-types', payload);
        setNotice(`Jenis sampah "${payload.name}" berhasil ditambahkan.`);
      }
      await load();
      resetForm();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menyimpan jenis sampah.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(wasteType: WasteType) {
    setError(null);
    setNotice(null);
    try {
      const { data } = await api.patch<{ wasteType: WasteType }>(`/waste-types/${wasteType.id}`, {
        isActive: !wasteType.isActive,
      });
      setWasteTypes((list) =>
        list.map((item) => (item.id === data.wasteType.id ? data.wasteType : item)),
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengubah status.'));
    }
  }

  return (
    <AppShell
      title="Jenis & Harga Sampah"
      subtitle={
        isAdmin ? 'Kelola master jenis sampah dan harga per kg' : 'Daftar jenis sampah dan harga'
      }
      tone="dark"
    >
      {loading && <p className="text-gray-500">Memuat jenis sampah...</p>}

      {isAdmin && !loading && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-5 mb-6 space-y-4">
          <h2 className="font-semibold text-gray-800">
            {editingId ? 'Ubah Jenis Sampah' : 'Tambah Jenis Sampah'}
          </h2>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama</label>
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
                placeholder="Misal: Botol Plastik"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Satuan</label>
              <input
                value={form.unit}
                onChange={(event) => setForm({ ...form, unit: event.target.value })}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
                placeholder="kg"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Harga per kg (Rp)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.pricePerKg}
                onChange={(event) => setForm({ ...form, pricePerKg: event.target.value })}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
                placeholder="0"
              />
            </div>
            <label className="sm:col-span-1 flex items-end gap-2 pb-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              Aktif
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-green-500 to-blue-500 text-white px-5 py-2.5 rounded-full font-semibold shadow hover:shadow-lg transition-shadow disabled:opacity-60"
            >
              {editingId ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {submitting ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2.5 rounded-full font-medium text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="mb-4 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
      {notice && (
        <p className="mb-4 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">{notice}</p>
      )}

      {!loading && wasteTypes.length === 0 && (
        <div className="bg-white rounded-2xl shadow p-6 text-gray-500">Belum ada jenis sampah.</div>
      )}

      {wasteTypes.length > 0 && (
        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Nama</th>
                  <th className="px-4 py-3 font-medium text-right">Harga</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  {isAdmin && <th className="px-4 py-3 font-medium text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {wasteTypes.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{item.name}</td>
                    <td className="px-4 py-3 text-right text-gray-700">
                      {rupiah.format(item.pricePerKg)} / {item.unit}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                          item.isActive
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {item.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleActive(item)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-800 px-2 py-1 rounded hover:bg-gray-100"
                          >
                            <Power className="h-3.5 w-3.5" />
                            {item.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                        </div>
                      </td>
                    )}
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
