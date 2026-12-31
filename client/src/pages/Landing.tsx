import { useState, useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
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
  Sparkles,
  ShieldCheck,
  Zap,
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

const MARQUEE_WASTE = WASTE_TYPES.map((t) => `${t.name} · ${t.price}`);

const MARQUEE_TAGLINE = [
  'Daur Ulang Sampah',
  'Tabungan Digital',
  'Lingkungan Lebih Bersih',
  'Poin & Reward',
  'Penjemputan Sampah',
  'Laporan Real-time',
];

/** Animasi muncul saat elemen masuk ke viewport. */
function Reveal({
  children,
  delay = 0,
  y = 26,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

/** Bilah animasi berjalan tanpa henti (marquee). */
function Marquee({
  items,
  reverse = false,
  itemClassName = '',
  className = '',
}: {
  items: string[];
  reverse?: boolean;
  itemClassName?: string;
  className?: string;
}) {
  const doubled = [...items, ...items];
  return (
    <div className={`marquee-mask overflow-hidden ${className}`}>
      <div
        className={`flex w-max gap-4 ${reverse ? 'animate-marquee-reverse' : 'animate-marquee'}`}
      >
        {doubled.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className={`flex shrink-0 items-center whitespace-nowrap ${itemClassName}`}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Landing() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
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
    <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Latar ambien: blob bercahaya yang melayang perlahan */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 animate-float rounded-full bg-green-300/40 blur-3xl" />
        <div className="absolute right-0 top-1/3 h-96 w-96 animate-float-slow rounded-full bg-blue-300/40 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/3 h-72 w-72 animate-float rounded-full bg-emerald-200/40 blur-3xl" />
      </div>

      {/* Navbar kapsul (pill-shaped) yang melayang, tidak selebar layar */}
      <div className="fixed inset-x-0 top-4 z-50 px-4 sm:top-6">
        <nav className="relative mx-auto w-full max-w-4xl">
          <div
            className={`flex h-14 items-center justify-between gap-2 rounded-full border pl-3 pr-2 transition-all duration-500 sm:h-16 sm:pl-4 ${
              isScrolled
                ? 'border-white/70 bg-white/75 shadow-[0_10px_40px_-10px_rgba(16,185,129,0.4)] backdrop-blur-xl'
                : 'border-white/60 bg-white/45 shadow-[0_8px_32px_-14px_rgba(2,6,23,0.3)] backdrop-blur-lg'
            }`}
          >
            {/* Brand */}
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="group flex shrink-0 items-center gap-2"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-r from-green-500 to-blue-500 shadow-[0_0_18px_-2px_rgba(34,197,94,0.85)]">
                <Recycle className="h-5 w-5 text-white" />
              </span>
              <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
                SIMBAS
              </span>
            </button>

            {/* Menu desktop */}
            <div className="hidden items-center gap-1 md:flex">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => scrollToSection(item)}
                  className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    activeSection === item ? 'text-green-600' : 'text-gray-600 hover:text-green-600'
                  }`}
                >
                  {activeSection === item && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-green-100/80"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 capitalize">{item}</span>
                </button>
              ))}
            </div>

            {/* Aksi */}
            <div className="flex shrink-0 items-center gap-1.5">
              <Link
                to="/login"
                className="hidden rounded-full px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:text-green-600 sm:inline-flex"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="group inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-green-500 to-blue-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_6px_20px_-6px_rgba(34,197,94,0.95)] transition-all hover:shadow-[0_10px_30px_-4px_rgba(34,197,94,1)] sm:px-5"
              >
                Daftar
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <button
                type="button"
                aria-label={isMobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
                aria-expanded={isMobileMenuOpen}
                onClick={() => setIsMobileMenuOpen((v) => !v)}
                className="grid h-9 w-9 place-items-center rounded-full text-gray-700 transition-colors hover:bg-white/70 md:hidden"
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Menu seluler: panel kaca terpisah di bawah kapsul */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="absolute inset-x-0 top-full mt-2 rounded-3xl border border-white/70 bg-white/80 p-2 shadow-[0_20px_50px_-20px_rgba(2,6,23,0.4)] backdrop-blur-xl md:hidden"
              >
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => scrollToSection(item)}
                    className="block w-full rounded-2xl px-4 py-2.5 text-left text-sm font-medium capitalize text-gray-700 transition-colors hover:bg-green-50 hover:text-green-600"
                  >
                    {item}
                  </button>
                ))}
                <Link
                  to="/login"
                  className="block rounded-2xl px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-green-50 hover:text-green-600"
                >
                  Masuk
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </div>

      {/* Hero */}
      <section id="home" className="relative scroll-mt-28 px-4 pb-16 pt-32 sm:pt-36">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-12 md:grid-cols-2">
            <div className="space-y-7">
              <motion.span
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="inline-flex items-center gap-2 rounded-full border border-green-200/70 bg-white/60 px-4 py-1.5 text-sm font-medium text-green-700 shadow-[0_0_22px_-8px_rgba(34,197,94,0.9)] backdrop-blur-md"
              >
                <Sparkles className="h-4 w-4" />
                Bank Sampah Digital
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.05, ease: 'easeOut' }}
                className="text-5xl font-bold leading-[1.1] md:text-6xl"
              >
                Sampah Anda,
                <span className="text-glow bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                  {' '}
                  Berkah untuk Masa Depan
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
                className="max-w-xl text-xl text-gray-600"
              >
                Bergabunglah dengan SIMBAS dan ubah sampah menjadi tabungan. Lindungi lingkungan,
                raih manfaat finansial.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.25, ease: 'easeOut' }}
                className="flex flex-wrap gap-4"
              >
                <Link
                  to="/register"
                  className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-green-500 to-blue-500 px-8 py-4 font-semibold text-white shadow-[0_12px_40px_-12px_rgba(34,197,94,1)] transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_50px_-10px_rgba(34,197,94,1)]"
                >
                  Mulai Sekarang
                  <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
                <button
                  type="button"
                  onClick={() => scrollToSection('tentang')}
                  className="rounded-full border border-white/70 bg-white/50 px-8 py-4 font-semibold text-green-700 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white/80 hover:shadow-[0_18px_40px_-18px_rgba(34,197,94,0.9)]"
                >
                  Pelajari Lebih Lanjut
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2 text-sm text-gray-600"
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-green-600" /> Aman & terpercaya
                </span>
                <span className="inline-flex items-center gap-2">
                  <Zap className="h-4 w-4 text-blue-600" /> Pencatatan real-time
                </span>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
              className="relative mx-auto w-full max-w-md"
            >
              <div className="absolute -inset-4 animate-glow rounded-[2.5rem] bg-gradient-to-r from-green-400 to-blue-400 opacity-40 blur-2xl" />
              <div className="relative animate-float-slow rounded-3xl border border-white/70 bg-white/70 p-3 shadow-2xl backdrop-blur-xl">
                <div className="relative overflow-hidden rounded-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=600&h=400&fit=crop"
                    alt="Daur ulang sampah"
                    className="h-full w-full rounded-2xl object-cover"
                  />
                  <span className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 animate-shine bg-gradient-to-r from-transparent via-white/60 to-transparent" />
                </div>
                <div className="absolute -bottom-5 -left-4 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/85 px-4 py-3 shadow-xl backdrop-blur-xl sm:-left-6">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-green-100">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                  </span>
                  <div>
                    <div className="text-sm font-bold text-gray-800">+Rp 12.500</div>
                    <div className="text-xs text-gray-500">Saldo hari ini</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Marquee jenis sampah */}
      <div className="relative border-y border-white/60 bg-white/40 py-5 backdrop-blur-md">
        <Marquee
          items={MARQUEE_WASTE}
          itemClassName="gap-2 rounded-full border border-white/70 bg-white/70 px-5 py-2 text-sm font-medium text-gray-700 shadow-sm backdrop-blur-md"
        />
      </div>

      {/* Statistik */}
      <section className="relative overflow-hidden py-16">
        <div className="aurora-bg animate-aurora absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {STATS.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 0.08}>
                <div className="h-full rounded-2xl border border-white/25 bg-white/10 px-6 py-8 text-center text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl">
                  <div className="text-4xl font-bold md:text-5xl">{stat.value}</div>
                  <div className="mt-2 text-sm text-green-50/90">{stat.label}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Tentang */}
      <section id="tentang" className="scroll-mt-28 px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <Reveal className="mb-16 text-center">
            <h2 className="text-4xl font-bold">Tentang SIMBAS</h2>
            <p className="mx-auto mt-4 max-w-3xl text-xl text-gray-600">
              Sistem Informasi Bank Sampah yang menghubungkan masyarakat dengan pengelolaan sampah
              yang berkelanjutan
            </p>
          </Reveal>
          <div className="grid items-center gap-12 md:grid-cols-2">
            <Reveal className="space-y-6">
              <p className="leading-relaxed text-gray-700">
                SIMBAS hadir sebagai solusi inovatif dalam pengelolaan sampah rumah tangga. Kami
                percaya bahwa setiap sampah memiliki nilai ekonomis yang dapat dimanfaatkan,
                sekaligus membantu menjaga kelestarian lingkungan.
              </p>
              <p className="leading-relaxed text-gray-700">
                Dengan teknologi digital, kami memudahkan masyarakat untuk menabung sampah dan
                memantau saldo mereka secara real-time. Bergabunglah dengan ribuan nasabah yang
                telah merasakan manfaatnya!
              </p>
              <div className="flex items-center gap-4 rounded-2xl border border-white/70 bg-white/60 p-6 shadow-[0_18px_40px_-28px_rgba(34,197,94,0.9)] backdrop-blur-xl">
                <Users className="h-12 w-12 shrink-0 text-green-600" />
                <div>
                  <div className="text-2xl font-bold text-green-600">5000+</div>
                  <div className="text-gray-600">Nasabah Aktif Terdaftar</div>
                </div>
              </div>
            </Reveal>
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  icon: Leaf,
                  title: 'Ramah Lingkungan',
                  desc: 'Kurangi sampah di TPA',
                  cls: 'from-green-100 to-green-200 text-green-600',
                  shift: '',
                },
                {
                  icon: TrendingUp,
                  title: 'Untung Berlipat',
                  desc: 'Sampah jadi rupiah',
                  cls: 'from-blue-100 to-blue-200 text-blue-600',
                  shift: 'mt-8',
                },
                {
                  icon: Award,
                  title: 'Reward Menarik',
                  desc: 'Bonus & hadiah',
                  cls: 'from-yellow-100 to-yellow-200 text-yellow-600',
                  shift: '-mt-8',
                },
                {
                  icon: Recycle,
                  title: 'Mudah & Praktis',
                  desc: 'Sistem digital',
                  cls: 'from-purple-100 to-purple-200 text-purple-600',
                  shift: '',
                },
              ].map((card, i) => (
                <Reveal key={card.title} delay={i * 0.08} className={card.shift}>
                  <div
                    className={`group h-full rounded-2xl border border-white/60 bg-gradient-to-br ${card.cls} p-6 shadow-lg backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_45px_-22px_rgba(34,197,94,0.85)]`}
                  >
                    <card.icon className="mb-4 h-12 w-12 transition-transform duration-300 group-hover:scale-110" />
                    <h3 className="mb-2 text-lg font-bold text-gray-800">{card.title}</h3>
                    <p className="text-sm text-gray-600">{card.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Layanan */}
      <section id="layanan" className="relative scroll-mt-28 px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <Reveal className="mb-16 text-center">
            <h2 className="text-4xl font-bold">Layanan Kami</h2>
            <p className="mt-4 text-xl text-gray-600">Berbagai kemudahan untuk nasabah SIMBAS</p>
          </Reveal>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature, i) => (
              <Reveal key={feature.title} delay={i * 0.08}>
                <div className="group relative h-full overflow-hidden rounded-3xl border border-white/70 bg-white/65 p-8 shadow-lg backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_24px_60px_-24px_rgba(34,197,94,0.9)]">
                  <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-green-400/30 to-blue-400/30 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="relative">
                    <div className="mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-r from-green-500 to-blue-500 shadow-[0_0_26px_-4px_rgba(34,197,94,0.9)] transition-transform duration-300 group-hover:scale-105">
                      <feature.icon className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="mb-3 text-xl font-bold">{feature.title}</h3>
                    <p className="text-gray-600">{feature.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Harga */}
      <section id="harga" className="scroll-mt-28 px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <Reveal className="mb-16 text-center">
            <h2 className="text-4xl font-bold">Daftar Harga Sampah</h2>
            <p className="mt-4 text-xl text-gray-600">Harga terbaru untuk berbagai jenis sampah</p>
          </Reveal>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {WASTE_TYPES.map((type, i) => (
              <Reveal key={type.name} delay={(i % 3) * 0.08}>
                <div className="group h-full overflow-hidden rounded-2xl border border-white/70 bg-white/70 shadow-lg backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_55px_-25px_rgba(34,197,94,0.9)]">
                  <div className={`${type.color} h-2`} />
                  <div className="p-6">
                    <div className="mb-4 flex items-start justify-between">
                      <h3 className="text-xl font-bold">{type.name}</h3>
                      <div
                        className={`${type.color} h-12 w-12 rounded-lg opacity-20 transition-opacity duration-300 group-hover:opacity-40`}
                      />
                    </div>
                    <div className="text-3xl font-bold text-green-600">{type.price}</div>
                    <p className="mt-2 text-sm text-gray-500">*Harga dapat berubah sewaktu-waktu</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] border border-white/20 bg-gradient-to-r from-green-600 to-blue-600 px-8 py-14 text-center text-white shadow-[0_30px_80px_-30px_rgba(34,197,94,0.95)]">
              <div className="absolute -left-16 -top-16 h-56 w-56 animate-float rounded-full bg-white/25 blur-3xl" />
              <div className="absolute -bottom-16 -right-10 h-56 w-56 animate-float-slow rounded-full bg-blue-300/30 blur-3xl" />
              <div className="relative">
                <h2 className="text-4xl font-bold">Siap Memulai Perjalanan Hijau Anda?</h2>
                <p className="mb-8 mt-6 text-xl opacity-90">
                  Daftar sekarang dan dapatkan bonus saldo awal Rp 10.000 untuk nasabah baru!
                </p>
                <Link
                  to="/register"
                  className="inline-block rounded-full bg-white px-10 py-4 text-lg font-bold text-green-600 shadow-[0_0_34px_-6px_rgba(255,255,255,0.95)] transition-all hover:-translate-y-0.5 hover:shadow-[0_0_50px_-4px_rgba(255,255,255,1)]"
                >
                  Daftar Gratis Sekarang
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Kontak */}
      <section id="kontak" className="scroll-mt-28 px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <Reveal className="mb-16 text-center">
            <h2 className="text-4xl font-bold">Hubungi Kami</h2>
            <p className="mt-4 text-xl text-gray-600">Kami siap membantu Anda</p>
          </Reveal>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: MapPin,
                title: 'Alamat',
                lines: ['Jl. Lingkungan Hijau No. 123', 'Jakarta Selatan, 12345'],
              },
              {
                icon: Phone,
                title: 'Telepon',
                lines: ['+62 812-3456-7890', '+62 21-1234-5678'],
              },
              {
                icon: Mail,
                title: 'Email',
                lines: ['info@simbas.id', 'support@simbas.id'],
              },
            ].map((card, i) => (
              <Reveal key={card.title} delay={i * 0.08}>
                <div className="group h-full rounded-2xl border border-white/70 bg-gradient-to-br from-white/80 to-green-50/60 p-8 text-center shadow-lg backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_22px_50px_-24px_rgba(34,197,94,0.9)]">
                  <card.icon className="mx-auto mb-4 h-12 w-12 text-green-600 transition-transform duration-300 group-hover:scale-110" />
                  <h3 className="mb-2 text-lg font-bold">{card.title}</h3>
                  <p className="text-gray-600">
                    {card.lines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Marquee tagline sebelum footer */}
      <div className="relative border-y border-white/10 bg-gray-900 py-5">
        <Marquee
          items={MARQUEE_TAGLINE}
          reverse
          itemClassName="gap-3 px-6 text-lg font-semibold text-white/70"
        />
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 px-4 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 grid gap-8 md:grid-cols-4">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <div className="rounded-lg bg-gradient-to-r from-green-500 to-blue-500 p-2 shadow-[0_0_20px_-4px_rgba(34,197,94,0.9)]">
                  <Recycle className="h-6 w-6" />
                </div>
                <span className="text-xl font-bold">SIMBAS</span>
              </div>
              <p className="text-sm text-gray-400">
                Mengelola sampah, membangun masa depan yang lebih hijau dan sejahtera.
              </p>
            </div>
            <div>
              <h4 className="mb-4 font-bold">Menu</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('home')}
                    className="hover:text-white"
                  >
                    Beranda
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('tentang')}
                    className="hover:text-white"
                  >
                    Tentang Kami
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('layanan')}
                    className="hover:text-white"
                  >
                    Layanan
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('harga')}
                    className="hover:text-white"
                  >
                    Harga
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-bold">Layanan</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Setoran Sampah</li>
                <li>Tabungan Digital</li>
                <li>Penjemputan</li>
                <li>Edukasi Lingkungan</li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-bold">Ikuti Kami</h4>
              <div className="flex gap-4">
                <a
                  href="#"
                  aria-label="Situs web"
                  className="rounded-full bg-gray-800 p-3 transition-all hover:-translate-y-0.5 hover:bg-green-600 hover:shadow-[0_0_24px_-4px_rgba(34,197,94,1)]"
                >
                  <Globe className="h-5 w-5" />
                </a>
                <a
                  href="#"
                  aria-label="Instagram"
                  className="rounded-full bg-gray-800 p-3 transition-all hover:-translate-y-0.5 hover:bg-green-600 hover:shadow-[0_0_24px_-4px_rgba(34,197,94,1)]"
                >
                  <Camera className="h-5 w-5" />
                </a>
                <a
                  href="#"
                  aria-label="WhatsApp"
                  className="rounded-full bg-gray-800 p-3 transition-all hover:-translate-y-0.5 hover:bg-green-600 hover:shadow-[0_0_24px_-4px_rgba(34,197,94,1)]"
                >
                  <MessageCircle className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 SIMBAS - Kelompok 12 Beginner. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
