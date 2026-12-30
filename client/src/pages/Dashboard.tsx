import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  Truck,
  Coins,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MENU = [
  { icon: Wallet, label: 'Saldo & Tabungan', to: '/ledger' },
  { icon: ArrowDownToLine, label: 'Setoran Sampah', to: '/deposits' },
  { icon: ArrowUpFromLine, label: 'Penarikan Saldo', to: '/withdrawals' },
  { icon: Truck, label: 'Permintaan Penjemputan', to: '/pickups' },
  { icon: Coins, label: 'Poin Reward', to: '/points' },
];

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-4 py-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <LayoutDashboard className="h-7 w-7" />
            <div>
              <h1 className="text-xl font-bold">Dashboard Nasabah</h1>
              <p className="text-sm text-white/80">Halo, {user?.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 px-4 py-2 rounded-full text-sm font-medium transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto p-4 sm:p-6">
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-gray-500 text-sm">Saldo tabungan</p>
              <p className="text-3xl font-bold text-green-600">
                {rupiah.format(user?.balance ?? 0)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-gray-500 text-sm">Poin reward</p>
              <p className="text-3xl font-bold text-amber-500">{user?.points ?? 0}</p>
            </div>
          </div>
          <p className="text-gray-400 text-sm mt-2">
            Saldo bersumber dari buku besar (ledger) transaksi Anda. Poin diperoleh otomatis dari
            setiap setoran.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {MENU.map((item) => {
            const card = (
              <>
                <div className="bg-gradient-to-r from-green-500 to-blue-500 p-3 rounded-xl">
                  <item.icon className="h-6 w-6 text-white" />
                </div>
                <span className="font-medium text-gray-700">{item.label}</span>
              </>
            );

            const base = 'bg-white rounded-2xl shadow p-5 flex items-center gap-4';
            return item.to ? (
              <Link
                key={item.label}
                to={item.to}
                className={`${base} hover:shadow-md transition-shadow`}
              >
                {card}
              </Link>
            ) : (
              <div key={item.label} className={base}>
                {card}
              </div>
            );
          })}
        </div>
        <div className="mt-6">
          <Link to="/" className="text-gray-400 text-sm hover:text-green-600">
            &larr; Kembali ke beranda
          </Link>
        </div>
      </main>
    </div>
  );
}
