import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { rupiah } from '../lib/format';
import type { UserSummary, Withdrawal } from '../lib/types';

export default function WithdrawalNew() {
  const navigate = useNavigate();
  const [nasabah, setNasabah] = useState<UserSummary[]>([]);
  const [userId, setUserId] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Tunai');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{ users: UserSummary[] }>('/users', {
          params: { role: 'NASABAH', limit: 100 },
        });
        if (!active) return;
        setNasabah(data.users);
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

  const selected = useMemo(
    () => nasabah.find((item) => item.id === userId) ?? null,
    [nasabah, userId],
  );

  const amountValue = Number(amount);
  const amountValid = Number.isInteger(amountValue) && amountValue > 0;
  const remaining = selected && amountValid ? selected.balance - amountValue : null;
  const insufficient = remaining !== null && remaining < 0;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!userId) {
      setError('Nasabah wajib dipilih.');
      return;
    }
    if (!amountValid) {
      setError('Jumlah penarikan harus bilangan bulat lebih dari 0.');
      return;
    }
    if (selected && amountValue > selected.balance) {
      setError('Saldo nasabah tidak mencukupi.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post<{ withdrawal: Withdrawal }>('/withdrawals', {
        userId,
        amount: amountValue,
        method: method.trim() || undefined,
        note: note.trim() || undefined,
      });
      navigate(`/withdrawals?created=${data.withdrawal.code}`, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menyimpan penarikan.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell title="Penarikan Baru" subtitle="Catat penarikan saldo untuk nasabah" tone="dark">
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

            {selected && (
              <div className="rounded-xl bg-gray-50 px-4 py-3 text-sm">
                <span className="text-gray-500">Saldo tersedia: </span>
                <span className="font-semibold text-green-600">
                  {rupiah.format(selected.balance)}
                </span>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow p-5 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Jumlah penarikan (Rp)
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Metode</label>
                <select
                  value={method}
                  onChange={(event) => setMethod(event.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
                >
                  <option value="Tunai">Tunai</option>
                  <option value="Transfer Bank">Transfer Bank</option>
                  <option value="E-Wallet">E-Wallet</option>
                </select>
              </div>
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
                placeholder="Misal: penarikan tunai di kantor"
              />
            </div>

            {selected && amountValid && (
              <div className="border-t border-gray-100 pt-4 flex items-center justify-between text-sm">
                <span className="text-gray-500">Sisa saldo setelah penarikan</span>
                <span
                  className={`font-semibold ${insufficient ? 'text-red-600' : 'text-gray-800'}`}
                >
                  {rupiah.format(remaining ?? 0)}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting || insufficient}
              className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-6 py-2.5 rounded-full font-semibold shadow hover:shadow-lg transition-shadow disabled:opacity-60"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Penarikan'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/withdrawals')}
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
