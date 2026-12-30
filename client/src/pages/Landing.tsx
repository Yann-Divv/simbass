import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Recycle,
  Leaf,
  TrendingUp,
  Users,
  Award,
  ChevronRight,
  Menu,
  X,
  MapPin,
  Phone,
  Mail,
  Globe,
  Camera,
  MessageCircle,
  type LucideIcon,
} from 'lucide-react';

interface Feature {
  icon: LucideIcon;
  title: string;
  desc: string;
}

interface Stat {
  value: string;
  label: string;
}

interface WasteType {
  name: string;
  price: string;
  color: string;
}

const NAV_ITEMS = ['home', 'tentang', 'layanan', 'harga', 'kontak'];

const FEATURES: Feature[] = [
  { icon: Recycle, title: 'Kelola Sampah', desc: 'Tukar sampah Anda menjadi uang dengan mudah' },
  {
    icon: TrendingUp,
    title: 'Tabungan Digital',
    desc: 'Pantau saldo dan transaksi secara real-time',
  },
  {
    icon: Leaf,
    title: 'Ramah Lingkungan',
    desc: 'Berkontribusi untuk lingkungan yang lebih bersih',
  },
  { icon: Award, title: 'Reward Menarik', desc: 'Dapatkan poin dan hadiah istimewa' },
];

const STATS: Stat[] = [
  { value: '5000+', label: 'Nasabah Aktif' },
  { value: '50 Ton', label: 'Sampah Terkelola' },
  { value: '15+', label: 'Titik Pengumpulan' },
  { value: '98%', label: 'Kepuasan Nasabah' },
];

const WASTE_TYPES: WasteType[] = [
  { name: 'Plastik', price: 'Rp 3.000/kg', color: 'bg-blue-500' },
  { name: 'Kertas', price: 'Rp 1.500/kg', color: 'bg-yellow-500' },
  { name: 'Botol Kaca', price: 'Rp 2.000/kg', color: 'bg-green-500' },
  { name: 'Logam', price: 'Rp 5.000/kg', color: 'bg-gray-500' },
  { name: 'Kardus', price: 'Rp 1.800/kg', color: 'bg-orange-500' },
  { name: 'Elektronik', price: 'Nego', color: 'bg-purple-500' },
];

export default function Landing() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(sectionId);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Navbar */}
      <nav
        className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-lg' : 'bg-transparent'}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="bg-gradient-to-r from-green-500 to-blue-500 p-2 rounded-lg">
                <Recycle className="h-8 w-8 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                SIMBAS
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item}
                  onClick={() => scrollToSection(item)}
                  className={`capitalize font-medium transition-colors ${
                    activeSection === item ? 'text-green-600' : 'text-gray-700 hover:text-green-600'
                  }`}
                >
                  {item}
                </button>
              ))}
              <Link
                to="/login"
                className="font-medium text-gray-700 hover:text-green-600 transition-colors"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-6 py-2 rounded-full hover:shadow-lg transition-all"
              >
                Daftar Sekarang
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button className="md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white shadow-lg">
            <div className="px-4 py-4 space-y-3">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item}
                  onClick={() => scrollToSection(item)}
                  className="block w-full text-left capitalize font-medium text-gray-700 hover:text-green-600 py-2"
                >
                  {item}
                </button>
              ))}
              <Link
                to="/login"
                className="block w-full text-left font-medium text-gray-700 hover:text-green-600 py-2"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="block w-full text-center bg-gradient-to-r from-green-500 to-blue-500 text-white px-6 py-2 rounded-full"
              >
                Daftar Sekarang
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="home" className="pt-24 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                Sampah Anda,
                <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                  {' '}
                  Berkah untuk Masa Depan
                </span>
              </h1>
              <p className="text-xl text-gray-600">
                Bergabunglah dengan SIMBAS dan ubah sampah menjadi tabungan. Lindungi lingkungan,
                raih manfaat finansial.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-8 py-4 rounded-full font-semibold hover:shadow-xl transition-all flex items-center gap-2"
                >
                  Mulai Sekarang <ChevronRight />
                </Link>
                <button
                  onClick={() => scrollToSection('tentang')}
                  className="border-2 border-green-500 text-green-600 px-8 py-4 rounded-full font-semibold hover:bg-green-50 transition-all"
                >
                  Pelajari Lebih Lanjut
                </button>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-blue-400 rounded-3xl transform rotate-6 opacity-20"></div>
              <div className="relative bg-white p-8 rounded-3xl shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=600&h=400&fit=crop"
                  alt="Daur ulang sampah"
                  className="rounded-2xl w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-r from-green-600 to-blue-600">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-white">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-4xl md:text-5xl font-bold mb-2">{stat.value}</div>
                <div className="text-green-100">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tentang Section */}
      <section id="tentang" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Tentang SIMBAS</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Sistem Informasi Bank Sampah yang menghubungkan masyarakat dengan pengelolaan sampah
              yang berkelanjutan
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <p className="text-gray-700 leading-relaxed">
                SIMBAS hadir sebagai solusi inovatif dalam pengelolaan sampah rumah tangga. Kami
                percaya bahwa setiap sampah memiliki nilai ekonomis yang dapat dimanfaatkan,
                sekaligus membantu menjaga kelestarian lingkungan.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Dengan teknologi digital, kami memudahkan masyarakat untuk menabung sampah dan
                memantau saldo mereka secara real-time. Bergabunglah dengan ribuan nasabah yang
                telah merasakan manfaatnya!
              </p>
              <div className="flex items-center gap-4 bg-green-50 p-6 rounded-xl">
                <Users className="h-12 w-12 text-green-600" />
                <div>
                  <div className="font-bold text-2xl text-green-600">5000+</div>
                  <div className="text-gray-600">Nasabah Aktif Terdaftar</div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-green-100 to-green-200 p-6 rounded-2xl">
                <Leaf className="h-12 w-12 text-green-600 mb-4" />
                <h3 className="font-bold text-lg mb-2">Ramah Lingkungan</h3>
                <p className="text-gray-600 text-sm">Kurangi sampah di TPA</p>
              </div>
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 p-6 rounded-2xl mt-8">
                <TrendingUp className="h-12 w-12 text-blue-600 mb-4" />
                <h3 className="font-bold text-lg mb-2">Untung Berlipat</h3>
                <p className="text-gray-600 text-sm">Sampah jadi rupiah</p>
              </div>
              <div className="bg-gradient-to-br from-yellow-100 to-yellow-200 p-6 rounded-2xl -mt-8">
                <Award className="h-12 w-12 text-yellow-600 mb-4" />
                <h3 className="font-bold text-lg mb-2">Reward Menarik</h3>
                <p className="text-gray-600 text-sm">Bonus & hadiah</p>
              </div>
              <div className="bg-gradient-to-br from-purple-100 to-purple-200 p-6 rounded-2xl">
                <Recycle className="h-12 w-12 text-purple-600 mb-4" />
                <h3 className="font-bold text-lg mb-2">Mudah & Praktis</h3>
                <p className="text-gray-600 text-sm">Sistem digital</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Layanan Section */}
      <section id="layanan" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Layanan Kami</h2>
            <p className="text-xl text-gray-600">Berbagai kemudahan untuk nasabah SIMBAS</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="bg-gradient-to-br from-white to-gray-50 p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all hover:-translate-y-2 border border-gray-100"
              >
                <div className="bg-gradient-to-r from-green-500 to-blue-500 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
                  <feature.icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Harga Section */}
      <section id="harga" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Daftar Harga Sampah</h2>
            <p className="text-xl text-gray-600">Harga terbaru untuk berbagai jenis sampah</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WASTE_TYPES.map((type) => (
              <div
                key={type.name}
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all overflow-hidden group"
              >
                <div className={`${type.color} h-2`}></div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold">{type.name}</h3>
                    <div
                      className={`${type.color} w-12 h-12 rounded-lg opacity-20 group-hover:opacity-30 transition-all`}
                    ></div>
                  </div>
                  <div className="text-3xl font-bold text-green-600">{type.price}</div>
                  <p className="text-gray-500 text-sm mt-2">*Harga dapat berubah sewaktu-waktu</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-green-600 to-blue-600">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h2 className="text-4xl font-bold mb-6">Siap Memulai Perjalanan Hijau Anda?</h2>
          <p className="text-xl mb-8 opacity-90">
            Daftar sekarang dan dapatkan bonus saldo awal Rp 10.000 untuk nasabah baru!
          </p>
          <Link
            to="/register"
            className="inline-block bg-white text-green-600 px-10 py-4 rounded-full font-bold text-lg hover:shadow-2xl transition-all"
          >
            Daftar Gratis Sekarang
          </Link>
        </div>
      </section>

      {/* Kontak Section */}
      <section id="kontak" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Hubungi Kami</h2>
            <p className="text-xl text-gray-600">Kami siap membantu Anda</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-8 bg-gradient-to-br from-green-50 to-blue-50 rounded-2xl">
              <MapPin className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">Alamat</h3>
              <p className="text-gray-600">
                Jl. Lingkungan Hijau No. 123
                <br />
                Jakarta Selatan, 12345
              </p>
            </div>
            <div className="text-center p-8 bg-gradient-to-br from-green-50 to-blue-50 rounded-2xl">
              <Phone className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">Telepon</h3>
              <p className="text-gray-600">
                +62 812-3456-7890
                <br />
                +62 21-1234-5678
              </p>
            </div>
            <div className="text-center p-8 bg-gradient-to-br from-green-50 to-blue-50 rounded-2xl">
              <Mail className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">Email</h3>
              <p className="text-gray-600">
                info@simbas.id
                <br />
                support@simbas.id
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="bg-gradient-to-r from-green-500 to-blue-500 p-2 rounded-lg">
                  <Recycle className="h-6 w-6" />
                </div>
                <span className="text-xl font-bold">SIMBAS</span>
              </div>
              <p className="text-gray-400 text-sm">
                Mengelola sampah, membangun masa depan yang lebih hijau dan sejahtera.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Menu</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>
                  <a href="#home" className="hover:text-white">
                    Beranda
                  </a>
                </li>
                <li>
                  <a href="#tentang" className="hover:text-white">
                    Tentang Kami
                  </a>
                </li>
                <li>
                  <a href="#layanan" className="hover:text-white">
                    Layanan
                  </a>
                </li>
                <li>
                  <a href="#harga" className="hover:text-white">
                    Harga
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Layanan</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>Setoran Sampah</li>
                <li>Tabungan Digital</li>
                <li>Penjemputan</li>
                <li>Edukasi Lingkungan</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Ikuti Kami</h4>
              <div className="flex gap-4">
                <a
                  href="#"
                  className="bg-gray-800 p-3 rounded-full hover:bg-green-600 transition-colors"
                >
                  <Globe className="h-5 w-5" />
                </a>
                <a
                  href="#"
                  className="bg-gray-800 p-3 rounded-full hover:bg-green-600 transition-colors"
                >
                  <Camera className="h-5 w-5" />
                </a>
                <a
                  href="#"
                  className="bg-gray-800 p-3 rounded-full hover:bg-green-600 transition-colors"
                >
                  <MessageCircle className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2025 SIMBAS - Kelompok 12 Beginner. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
