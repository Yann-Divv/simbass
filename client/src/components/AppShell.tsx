import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AppShellProps {
  title: string;
  subtitle?: string;
  tone?: 'green' | 'dark';
  children: ReactNode;
}

export default function AppShell({ title, subtitle, tone = 'green', children }: AppShellProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const headerClass =
    tone === 'dark'
      ? 'bg-gray-900 text-white'
      : 'bg-gradient-to-r from-green-600 to-blue-600 text-white';

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className={`${headerClass} px-4 py-6`}>
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">{title}</h1>
            {subtitle && <p className="text-sm opacity-80">{subtitle}</p>}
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
        {children}

        <div className="mt-8 flex flex-wrap gap-4">
          <Link to="/dashboard" className="text-gray-400 text-sm hover:text-green-600">
            &larr; Dashboard
          </Link>
          <Link to="/" className="text-gray-400 text-sm hover:text-green-600">
            Beranda
          </Link>
        </div>
      </main>
    </div>
  );
}
