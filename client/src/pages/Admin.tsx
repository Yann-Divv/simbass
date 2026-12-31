import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpFromLine,
  BarChart3,
  ClipboardList,
  Coins,
  Plus,
  Recycle,
  Scale,
  ShieldCheck,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { LottieLight } from 'lottie-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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
import { formatWeight, rupiah } from '../lib/format';
import type { PickupStatus, ReportSummary } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import ecoAnimation from '../assets/eco-recycle.json';

const MODULES = [
  { icon: ClipboardList, label: 'Kelola Setoran', to: '/deposits' },
  { icon: ArrowUpFromLine, label: 'Penarikan Saldo', to: '/withdrawals' },
  { icon: Truck, label: 'Penjemputan', to: '/pickups' },
  { icon: Coins, label: 'Poin Reward', to: '/points' },
  { icon: Users, label: 'Data Nasabah', to: '/nasabah' },
  { icon: Recycle, label: 'Jenis & Harga Sampah', to: '/waste-types' },
  { icon: BarChart3, label: 'Laporan', to: '/reports' },
];

const PICKUP_META: { key: PickupStatus; label: string; color: string }[] = [
  { key: 'PENDING', label: 'Menunggu', color: '#f59e0b' },
  { key: 'SCHEDULED', label: 'Terjadwal', color: '#3b82f6' },
  { key: 'COMPLETED', label: 'Selesai', color: '#22c55e' },
  { key: 'CANCELLED', label: 'Dibatalkan', color: '#94a3b8' },
];

const CHART_TOOLTIP_STYLE = {
  borderRadius: 12,
  border: '1px solid var(--border)',
  background: 'var(--popover)',
  fontSize: 12,
} as const;

function shortDate(dateKey: string) {
  const [, month, day] = dateKey.split('-');
  return `${day}/${month}`;
}

export default function Admin() {
  const { user } = useAuth();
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
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat ringkasan operasional.'));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const dailyData = useMemo(
    () =>
      (summary?.depositsByDay ?? []).map((day) => ({
        label: shortDate(day.date),
        amount: day.amount,
        weight: day.weight,
      })),
    [summary],
  );

  const pickupData = useMemo(
    () =>
      PICKUP_META.map((meta) => ({
        name: meta.label,
        value: summary?.pickupsByStatus[meta.key] ?? 0,
        fill: meta.color,
      })),
    [summary],
  );

  const pickupTotal = pickupData.reduce((sum, item) => sum + item.value, 0);

  const wasteData = useMemo(
    () => (summary?.topWasteTypes ?? []).map((item) => ({ name: item.name, amount: item.amount })),
    [summary],
  );

  const stats = [
    {
      icon: Scale,
      label: 'Berat terkumpul',
      value: summary ? formatWeight(summary.totals.deposits.weight) : '-',
      hint: summary ? `${summary.totals.deposits.count} setoran` : '',
    },
    {
      icon: Wallet,
      label: 'Nilai setoran',
      value: summary ? rupiah.format(summary.totals.deposits.amount) : '-',
      hint: 'Dibayarkan ke nasabah',
    },
    {
      icon: TrendingUp,
      label: 'Saldo bersih',
      value: summary ? rupiah.format(summary.totals.netAmount) : '-',
      hint: summary ? `Penarikan ${rupiah.format(summary.totals.withdrawals.amount)}` : '',
    },
    {
      icon: Users,
      label: 'Nasabah',
      value: summary ? String(summary.nasabahCount) : '-',
      hint: summary ? `${summary.activeWasteTypes} jenis sampah aktif` : '',
    },
  ];

  return (
    <AppShell title="Panel Admin / Petugas" subtitle="Ringkasan operasional bank sampah" tone="dark">
      <div className="space-y-6">
        {/* Kartu sambutan */}
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 p-6 text-white shadow-lg">
            <div className="pointer-events-none absolute -top-20 right-0 h-56 w-56 rounded-full bg-emerald-400/20 blur-3xl" />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-4">
                <Badge className="border-white/20 bg-white/10 text-white hover:bg-white/15">
                  <ShieldCheck className="size-3" />
                  {user?.role === 'ADMIN' ? 'Administrator' : 'Petugas'}
                </Badge>
                <div>
                  <h2 className="font-heading text-2xl font-bold">Halo, {user?.name}</h2>
                  <p className="mt-1 text-sm text-white/70">
                    Pantau setoran, penjemputan, dan performa bank sampah hari ini.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    asChild
                    size="sm"
                    className="bg-emerald-500 text-white hover:bg-emerald-500/90"
                  >
                    <Link to="/deposits/new">
                      <Plus />
                      Setoran Baru
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="border-white/30 bg-transparent text-white hover:bg-white/15 hover:text-white"
                  >
                    <Link to="/reports">
                      <BarChart3 />
                      Lihat Laporan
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

        {/* Statistik utama */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.06}>
              <Card className="h-full">
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-emerald-400">
                      <stat.icon className="size-4" />
                    </div>
                    <span className="truncate text-xs text-muted-foreground">{stat.label}</span>
                  </div>
                  {loading ? (
                    <Skeleton className="h-7 w-24" />
                  ) : (
                    <p className="truncate font-heading text-xl font-semibold">{stat.value}</p>
                  )}
                  {stat.hint && <p className="truncate text-xs text-muted-foreground">{stat.hint}</p>}
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Nilai setoran harian */}
          <Reveal className="lg:col-span-3">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="size-4 text-green-600" />
                  Nilai setoran 30 hari terakhir
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-64 w-full" />
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={dailyData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="adminDepositFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.5} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.03} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="var(--border)"
                          vertical={false}
                        />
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
                          width={56}
                          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                          tickFormatter={(value) => `${Math.round(Number(value) / 1000)}rb`}
                        />
                        <Tooltip
                          formatter={(value) => [rupiah.format(Number(value)), 'Nilai']}
                          contentStyle={CHART_TOOLTIP_STYLE}
                        />
                        <Area
                          type="monotone"
                          dataKey="amount"
                          stroke="#10b981"
                          strokeWidth={2.5}
                          fill="url(#adminDepositFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </Reveal>

          {/* Status penjemputan */}
          <Reveal delay={0.08} className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="size-4 text-blue-500" />
                  Status penjemputan
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-64 w-full" />
                ) : (
                  <div className="flex flex-col items-center gap-4 sm:flex-row">
                    <div className="relative h-40 w-40 shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pickupData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={48}
                            outerRadius={72}
                            paddingAngle={3}
                            strokeWidth={0}
                          >
                            {pickupData.map((entry) => (
                              <Cell key={entry.name} fill={entry.fill} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-heading text-xl font-bold">{pickupTotal}</span>
                        <span className="text-[11px] text-muted-foreground">total</span>
                      </div>
                    </div>
                    <ul className="w-full space-y-2">
                      {pickupData.map((item) => (
                        <li key={item.name} className="flex items-center gap-2 text-sm">
                          <span
                            className="size-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.fill }}
                          />
                          <span className="flex-1 text-muted-foreground">{item.name}</span>
                          <span className="font-medium">{item.value}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </Reveal>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Jenis sampah teratas */}
          <Reveal className="lg:col-span-3">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Recycle className="size-4 text-green-600" />
                  Jenis sampah teratas
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-56 w-full" />
                ) : wasteData.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    Belum ada data setoran.
                  </p>
                ) : (
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        layout="vertical"
                        data={wasteData}
                        margin={{ top: 4, right: 16, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="var(--border)"
                          horizontal={false}
                        />
                        <XAxis
                          type="number"
                          tickLine={false}
                          axisLine={false}
                          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                          tickFormatter={(value) => `${Math.round(Number(value) / 1000)}rb`}
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={96}
                          tickLine={false}
                          axisLine={false}
                          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        />
                        <Tooltip
                          cursor={{ fill: 'var(--accent)' }}
                          formatter={(value) => [rupiah.format(Number(value)), 'Nilai']}
                          contentStyle={CHART_TOOLTIP_STYLE}
                        />
                        <Bar dataKey="amount" fill="#22c55e" radius={[0, 6, 6, 0]} barSize={16} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </Reveal>

          {/* Modul pengelolaan */}
          <Reveal delay={0.08} className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Modul pengelolaan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {MODULES.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="group flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors hover:border-emerald-500/40 hover:bg-accent"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
                      <item.icon className="size-4" />
                    </span>
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </div>
    </AppShell>
  );
}
