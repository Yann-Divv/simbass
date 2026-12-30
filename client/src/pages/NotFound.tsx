import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 px-4 text-center">
      <h1 className="text-6xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
        404
      </h1>
      <p className="text-gray-600 mt-4 mb-8">Halaman yang Anda cari tidak ditemukan.</p>
      <Link
        to="/"
        className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-8 py-3 rounded-full font-semibold hover:shadow-lg transition-all"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
