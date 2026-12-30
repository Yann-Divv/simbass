import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  Recycle,
  BarChart3,
  ClipboardList,
  ArrowUpFromLine,
  Truck,
  Coins,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MENU = [
  { icon: ClipboardList, label: 'Kelola Setoran', to: '/deposits' },
  { icon: ArrowUpFromLine, label: 'Penarikan Saldo', to: '/withdrawals' },
  { icon: Truck, label: 'Penjemputan', to: '/pickups' },
  { icon: Coins, label: 'Poin Reward', to: '/points' },
  { icon: Users, label: 'Data Nasabah', to: '/nasabah' },
  { icon: Recycle, label: 'Jenis & Harga Sampah', to: '/waste-types' },
  { icon: BarChart3, label: 'Laporan', to: '/reports' },
];

export default function Admin() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white px-4 py-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-7 w-7 text-green-400" />
            <div>
              <h1 className="text-xl font-bold">Panel Admin / Petugas</h1>
              <p className="text-sm text-white/70">
                {user?.name} &middot; {user?.role}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full text-sm font-medium transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto p-4 sm:p-6">
        <p className="text-gray-500 mb-6">
          Modul pengelolaan (setoran, nasabah, harga sampah, laporan) akan dilengkapi pada tahap
          berikutnya.
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          {MENU.map((item) => {
            const card = (
              <>
                <div className="bg-gray-900 p-3 rounded-xl">
                  <item.icon className="h-6 w-6 text-green-400" />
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
