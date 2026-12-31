import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Recycle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../lib/apiError';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await register({
        name,
        email,
        password,
        phone: phone.trim() ? phone.trim() : undefined,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mendaftar. Periksa kembali data Anda.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="bg-gradient-to-r from-green-500 to-blue-500 p-2 rounded-lg">
            <Recycle className="h-7 w-7 text-white" />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
            SIMBAS
          </span>
        </div>
        <h1 className="text-2xl font-bold text-center mb-2">Daftar Nasabah Baru</h1>
        <p className="text-center text-gray-500 mb-8">Mulai ubah sampah Anda menjadi tabungan.</p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            type="text"
            required
            aria-label="Nama lengkap"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nama lengkap"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none"
          />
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
            type="tel"
            aria-label="Nomor telepon (opsional)"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Nomor telepon (opsional)"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none"
          />
          <input
            type="password"
            required
            autoComplete="new-password"
            aria-label="Kata sandi"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Kata sandi (min. 8 karakter)"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none"
          />

          <div className="flex items-start gap-3 rounded-xl bg-gray-50 px-4 py-3">
            <input
              type="checkbox"
              id="setuju-syarat"
              name="setuju-syarat"
              required
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              aria-label="Saya menyetujui Syarat dan Ketentuan serta Kebijakan Privasi yang berlaku"
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-gray-300 text-green-600 accent-green-600 focus:ring-2 focus:ring-green-200"
            />
            <p className="text-sm leading-relaxed text-gray-600">
              <label htmlFor="setuju-syarat" className="cursor-pointer">
                Saya menyetujui{' '}
              </label>
              <Link
                to="/syarat-ketentuan"
                className="font-medium text-green-600 hover:underline"
              >
                Syarat dan Ketentuan
              </Link>{' '}
              &amp;{' '}
              <Link
                to="/kebijakan-privasi"
                className="font-medium text-green-600 hover:underline"
              >
                Kebijakan Privasi
              </Link>{' '}
              <label htmlFor="setuju-syarat" className="cursor-pointer">
                yang berlaku
              </label>
            </p>
          </div>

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
            {submitting ? 'Memproses...' : 'Daftar'}
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-6">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-green-600 font-medium hover:underline">
            Masuk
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
