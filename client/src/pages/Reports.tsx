import { useEffect, useState } from 'react';
import { Scale, TrendingUp, Truck, Users, Wallet } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { formatWeight, rupiah } from '../lib/format';
import type { PickupStatus, ReportSummary } from '../lib/types';

const PICKUP_LABELS: { key: PickupStatus; label: string; style: string }[] = [
  { key: 'PENDING', label: 'Menunggu', style: 'bg-amber-100 text-amber-700' },
  { key: 'SCHEDULED', label: 'Terjadwal', style: 'bg-blue-100 text-blue-700' },
  { key: 'COMPLETED', label: 'Selesai', style: 'bg-green-100 text-green-700' },
  { key: 'CANCELLED', label: 'Dibatalkan', style: 'bg-gray-200 text-gray-600' },
];

function shortDate(dateKey: string) {
  const [, month, day] = dateKey.split('-');
  return `${day}/${month}`;
}

export default function Reports() {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{ summary: ReportSummary }>('/reports/summary');
        if (active) setSummary(data.summary);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat laporan.'));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const maxDay = summary
    ? Math.max(1, ...summary.depositsByDay.map((day) => day.amount))
    : 1;
  const maxTop = summary
    ? Math.max(1, ...summary.topWasteTypes.map((item) => item.amount))
    : 1;

  return (
    <AppShell title="Laporan & Statistik" subtitle="Ringkasan aktivitas bank sampah" tone="dark">
      {loading && <p className="text-gray-500">Memuat laporan...</p>}
      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

      {summary && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Scale}
              label="Berat terkumpul"
              value={formatWeight(summary.totals.deposits.weight)}
              hint={`${summary.totals.deposits.count} setoran`}
            />
            <StatCard
              icon={Wallet}
              label="Nilai setoran"
              value={rupiah.format(summary.totals.deposits.amount)}
              hint="Total dibayarkan ke nasabah"
            />
            <StatCard
              icon={TrendingUp}
              label="Saldo bersih"
              value={rupiah.format(summary.totals.netAmount)}
              hint={`Penarikan ${rupiah.format(summary.totals.withdrawals.amount)}`}
            />
            <StatCard
              icon={Users}
              label="Nasabah"
              value={String(summary.nasabahCount)}
              hint={`${summary.activeWasteTypes} jenis sampah aktif`}
            />
          </div>

          <section className="bg-white rounded-2xl shadow p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-800">Nilai setoran 30 hari terakhir</h2>
              <span className="text-xs text-gray-400">puncak {rupiah.format(maxDay)}</span>
            </div>
            <div className="flex items-end gap-1 h-40">
              {summary.depositsByDay.map((day) => (
                <div
                  key={day.date}
                  className="flex-1 flex flex-col justify-end h-full"
                  title={`${day.date}: ${day.count} setoran \u00b7 ${rupiah.format(day.amount)}`}
                >
                  <div
                    className="w-full rounded-t bg-gradient-to-t from-green-500 to-blue-400 min-h-[2px]"
                    style={{ height: `${(day.amount / maxDay) * 100}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between text-[10px] text-gray-400 mt-2">
              <span>{shortDate(summary.depositsByDay[0]?.date ?? '')}</span>
              <span>
                {shortDate(summary.depositsByDay[summary.depositsByDay.length - 1]?.date ?? '')}
              </span>
            </div>
          </section>

          <div className="grid lg:grid-cols-2 gap-6">
            <section className="bg-white rounded-2xl shadow p-5">
              <h2 className="font-semibold text-gray-800 mb-4">Jenis sampah teratas</h2>
              {summary.topWasteTypes.length === 0 && (
                <p className="text-gray-400 text-sm">Belum ada data setoran.</p>
              )}
              <ul className="space-y-3">
                {summary.topWasteTypes.map((item) => (
                  <li key={item.name}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700">{item.name}</span>
                      <span className="text-gray-500">
                        {formatWeight(item.weight)} &middot; {rupiah.format(item.amount)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-green-500 to-blue-400"
                        style={{ width: `${(item.amount / maxTop) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-white rounded-2xl shadow p-5">
              <div className="flex items-center gap-2 mb-4">
                <Truck className="h-5 w-5 text-gray-400" />
                <h2 className="font-semibold text-gray-800">Status penjemputan</h2>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {PICKUP_LABELS.map((item) => (
                  <div key={item.key} className="rounded-xl border border-gray-100 p-4">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${item.style}`}>
                      {item.label}
                    </span>
                    <p className="text-2xl font-bold text-gray-800 mt-3">
                      {summary.pickupsByStatus[item.key]}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Scale;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="bg-white rounded-2xl shadow p-5">
      <div className="flex items-center gap-3">
        <div className="bg-gray-900 p-2.5 rounded-xl">
          <Icon className="h-5 w-5 text-green-400" />
        </div>
        <span className="text-sm text-gray-500">{label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-800 mt-3">{value}</p>
      <p className="text-xs text-gray-400 mt-1">{hint}</p>
    </div>
  );
}
