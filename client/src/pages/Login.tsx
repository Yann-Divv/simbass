import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Recycle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../lib/apiError';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const user = await login({ email, password });
      navigate(user.role === 'NASABAH' ? '/dashboard' : '/admin', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal masuk. Periksa email dan kata sandi Anda.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 px-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="bg-gradient-to-r from-green-500 to-blue-500 p-2 rounded-lg">
            <Recycle className="h-7 w-7 text-white" />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
            SIMBAS
          </span>
        </div>
        <h1 className="text-2xl font-bold text-center mb-2">Masuk ke Akun</h1>
        <p className="text-center text-gray-500 mb-8">Kelola tabungan sampah Anda dengan mudah.</p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            type="email"
            required
            autoComplete="email"
            aria-label="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none"
          />
          <input
            type="password"
            required
            autoComplete="current-password"
            aria-label="Kata sandi"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Kata sandi"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none"
          />

          {error && (
            <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-green-500 to-blue-500 text-white py-3 rounded-full font-semibold hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-6">
          Belum punya akun?{' '}
          <Link to="/register" className="text-green-600 font-medium hover:underline">
            Daftar
          </Link>
        </p>
        <p className="text-center mt-4">
          <Link to="/" className="text-gray-400 text-sm hover:text-green-600">
            &larr; Kembali ke beranda
          </Link>
        </p>
      </div>
    </div>
  );
}
