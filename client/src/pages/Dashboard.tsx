import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Coins,
  Sparkles,
  TrendingUp,
  Truck,
  Wallet,
} from 'lucide-react';
import { LottieLight } from 'lottie-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import AppShell from '../components/AppShell';
import Reveal from '../components/Reveal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiError';
import { formatDateTime, rupiah } from '../lib/format';
import type { LedgerEntry, LedgerType } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import ecoAnimation from '../assets/eco-recycle.json';
import coinsAnimation from '../assets/coins-float.json';

const QUICK_ACTIONS = [
  { icon: Wallet, label: 'Saldo & Tabungan', desc: 'Riwayat buku besar', to: '/ledger' },
  { icon: ArrowDownToLine, label: 'Setoran Sampah', desc: 'Catatan setoran Anda', to: '/deposits' },
  { icon: ArrowUpFromLine, label: 'Penarikan Saldo', desc: 'Ajukan penarikan', to: '/withdrawals' },
  { icon: Truck, label: 'Penjemputan', desc: 'Minta jemput sampah', to: '/pickups' },
  { icon: Coins, label: 'Poin Reward', desc: 'Kumpulkan poin', to: '/points' },
];

const LEDGER_LABEL: Record<LedgerType, string> = {
  DEPOSIT: 'Setoran',
  WITHDRAWAL: 'Penarikan',
  BONUS: 'Bonus',
  ADJUSTMENT: 'Penyesuaian',
};

function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
}

export default function Dashboard() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await api.get<{ entries: LedgerEntry[] }>('/ledger', {
          params: { limit: 40 },
        });
        if (active) setEntries(data.entries);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat ringkasan tabungan.'));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const chartData = useMemo(
    () =>
      [...entries]
        .reverse()
        .map((entry) => ({ label: shortDate(entry.createdAt), saldo: entry.balanceAfter })),
    [entries],
  );

  const depositCount = entries.filter((entry) => entry.type === 'DEPOSIT').length;
  const withdrawalCount = entries.filter((entry) => entry.type === 'WITHDRAWAL').length;
  const totalIn = entries
    .filter((entry) => entry.amount > 0)
    .reduce((sum, entry) => sum + entry.amount, 0);

  const stats = [
    { icon: Wallet, label: 'Saldo tabungan', value: rupiah.format(user?.balance ?? 0) },
    { icon: Coins, label: 'Poin reward', value: `${user?.points ?? 0} poin` },
    { icon: ArrowDownToLine, label: 'Setoran tercatat', value: `${depositCount}x` },
    { icon: ArrowUpFromLine, label: 'Penarikan', value: `${withdrawalCount}x` },
  ];

  return (
    <AppShell title="Dashboard Nasabah" subtitle="Ringkasan tabungan sampah Anda">
      <div className="space-y-6">
        {/* Kartu sambutan */}
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-600 via-emerald-600 to-blue-600 p-6 text-white shadow-lg">
            <div className="pointer-events-none absolute -top-16 -right-10 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-4">
                <Badge className="border-white/20 bg-white/15 text-white hover:bg-white/20">
                  <Sparkles className="size-3" />
                  Nasabah SIMBAS
                </Badge>
                <div>
                  <h2 className="font-heading text-2xl font-bold">Halo, {user?.name} 👋</h2>
                  <p className="mt-1 text-sm text-white/80">
                    Ubah sampahmu jadi tabungan. Terima kasih sudah menjaga lingkungan.
                  </p>
                </div>
                <div className="flex flex-wrap gap-6">
                  <div>
                    <p className="text-xs text-white/70">Saldo tabungan</p>
                    <p className="font-heading text-3xl font-bold">
                      {rupiah.format(user?.balance ?? 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-white/70">Poin reward</p>
                    <p className="font-heading text-3xl font-bold">{user?.points ?? 0}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button asChild size="sm" className="bg-white text-emerald-700 hover:bg-white/90">
                    <Link to="/deposits/new">
                      <ArrowDownToLine />
                      Catat Setoran
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="border-white/40 bg-transparent text-white hover:bg-white/15 hover:text-white"
                  >
                    <Link to="/pickups/new">
                      <Truck />
                      Minta Penjemputan
                    </Link>
                  </Button>
                </div>
              </div>
              <div className="mx-auto h-32 w-32 shrink-0 sm:h-40 sm:w-40">
                <LottieLight src={ecoAnimation} loop autoplay className="h-full w-full" />
              </div>
            </div>
          </div>
        </Reveal>

        {/* Statistik ringkas */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.06}>
              <Card className="h-full">
                <CardContent className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-500 to-blue-500 text-white">
                    <stat.icon className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs text-muted-foreground">{stat.label}</p>
                    <p className="truncate font-heading text-lg font-semibold">{stat.value}</p>
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>

        {/* Grafik tren saldo */}
        <Reveal>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="size-4 text-green-600" />
                Tren saldo tabungan
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 w-full" />
              ) : error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : chartData.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
                  <div className="h-36 w-36">
                    <LottieLight src={coinsAnimation} loop autoplay className="h-full w-full" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Belum ada transaksi. Saldo Anda akan muncul setelah setoran pertama dicatat.
                  </p>
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="saldoFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={0.45} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        minTickGap={24}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        width={52}
                        tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        tickFormatter={(value) => `${Math.round(Number(value) / 1000)}rb`}
                      />
                      <Tooltip
                        formatter={(value) => [rupiah.format(Number(value)), 'Saldo']}
                        contentStyle={{
                          borderRadius: 12,
                          border: '1px solid var(--border)',
                          background: 'var(--popover)',
                          fontSize: 12,
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="saldo"
                        stroke="#22c55e"
                        strokeWidth={2.5}
                        fill="url(#saldoFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Menu cepat */}
          <Reveal className="lg:col-span-3">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Menu cepat</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {QUICK_ACTIONS.map((action) => (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="group flex items-center gap-3 rounded-xl border p-3 transition-colors hover:border-green-500/40 hover:bg-accent"
                  >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-green-500 to-blue-500 text-white">
                      <action.icon className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{action.label}</p>
                      <p className="truncate text-xs text-muted-foreground">{action.desc}</p>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </Reveal>

          {/* Aktivitas terakhir */}
          <Reveal delay={0.08} className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Transaksi terakhir</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {loading && (
                  <>
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </>
                )}
                {!loading && entries.length === 0 && (
                  <p className="text-sm text-muted-foreground">Belum ada transaksi.</p>
                )}
                {!loading &&
                  entries.slice(0, 5).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {LEDGER_LABEL[entry.type] ?? 'Transaksi'}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {formatDateTime(entry.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-sm font-semibold ${
                          entry.amount >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {entry.amount >= 0 ? '+' : ''}
                        {rupiah.format(entry.amount)}
                      </span>
                    </div>
                  ))}
                {!loading && entries.length > 0 && (
                  <Button asChild variant="ghost" size="sm" className="w-full">
                    <Link to="/ledger">Lihat semua riwayat</Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          </Reveal>
        </div>

        {!loading && totalIn > 0 && (
          <p className="text-center text-xs text-muted-foreground">
            Total nilai transaksi masuk tercatat:{' '}
            <span className="font-semibold text-foreground">{rupiah.format(totalIn)}</span>
          </p>
        )}
      </div>
    </AppShell>
  );
}
