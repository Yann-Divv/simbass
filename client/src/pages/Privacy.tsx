import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Recycle, ShieldCheck } from 'lucide-react';

interface LegalSection {
  title: string;
  paragraphs?: string[];
  items?: string[];
}

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    title: 'Pendahuluan',
    paragraphs: [
      'Kebijakan Privasi ini menjelaskan bagaimana SIMBAS (Sistem Informasi Bank Sampah) mengumpulkan, menggunakan, menyimpan, dan melindungi data pribadi Anda ketika Anda mendaftar dan menggunakan layanan bank sampah digital kami.',
      'Kami berkomitmen untuk menghormati dan melindungi privasi Anda serta memproses data pribadi sesuai dengan Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi dan peraturan lain yang berlaku di Indonesia.',
      'Dengan mencentang kotak persetujuan pada saat pendaftaran atau menggunakan layanan kami, Anda menyatakan telah membaca dan menyetujui praktik pengelolaan data pribadi sebagaimana dijelaskan dalam dokumen ini.',
    ],
  },
  {
    title: 'Data Pribadi yang Kami Kumpulkan',
    items: [
      'Data identitas: nama lengkap, dan jenis peran akun (nasabah, petugas, atau admin).',
      'Data kontak: alamat email, nomor telepon, dan alamat tempat tinggal atau alamat penjemputan sampah.',
      'Data akun: kredensial masuk yang disimpan dalam bentuk kata sandi terenkripsi (hash) dan token sesi perangkat.',
      'Data transaksi: riwayat setoran sampah, berat dan jenis sampah, nilai transaksi, saldo, poin reward, serta riwayat penarikan.',
      'Data permintaan penjemputan: alamat, jadwal, status, dan catatan penjemputan.',
      'Data teknis: alamat IP, jenis peramban dan perangkat, waktu akses, serta catatan aktivitas sistem untuk keperluan keamanan dan pemantauan kesalahan.',
    ],
  },
  {
    title: 'Cara Kami Mengumpulkan Data',
    items: [
      'Secara langsung dari Anda, yaitu ketika mengisi formulir pendaftaran, memperbarui profil, mengajukan penjemputan, atau mengajukan penarikan saldo.',
      'Secara otomatis saat Anda menggunakan layanan, melalui cookie, catatan log server, dan mekanisme keamanan aplikasi.',
      'Dari petugas bank sampah, yaitu data hasil penimbangan dan verifikasi sampah yang Anda setorkan.',
    ],
  },
  {
    title: 'Tujuan dan Dasar Penggunaan Data',
    items: [
      'Membuat, memverifikasi, dan mengelola akun serta memberikan akses ke layanan SIMBAS.',
      'Mencatat setoran sampah, menghitung saldo dan poin, serta memproses penarikan saldo.',
      'Menjadwalkan dan melaksanakan permintaan penjemputan sampah.',
      'Menyusun laporan dan statistik internal mengenai aktivitas bank sampah dalam bentuk agregat.',
      'Menjaga keamanan layanan, mendeteksi kecurangan, dan mencegah penyalahgunaan akun.',
      'Mengirimkan pemberitahuan penting terkait akun, transaksi, dan perubahan layanan.',
      'Memenuhi kewajiban hukum serta menanggapi permintaan yang sah dari instansi berwenang.',
    ],
  },
  {
    title: 'Dasar Hukum Pemrosesan',
    paragraphs: [
      'Kami memproses data pribadi Anda atas dasar persetujuan yang Anda berikan saat pendaftaran, pelaksanaan perjanjian layanan antara Anda dan kami, kewajiban hukum yang berlaku, serta kepentingan sah kami untuk menjaga keamanan dan keberlangsungan layanan.',
      'Anda dapat menarik kembali persetujuan Anda sewaktu-waktu. Namun perlu diperhatikan bahwa penarikan persetujuan dapat menyebabkan kami tidak dapat lagi menyediakan sebagian atau seluruh layanan kepada Anda.',
    ],
  },
  {
    title: 'Berbagi Data dengan Pihak Ketiga',
    paragraphs: [
      'Kami tidak menjual, menyewakan, atau memperdagangkan data pribadi Anda kepada pihak lain.',
      'Data pribadi hanya dapat diakses oleh petugas dan pengelola SIMBAS yang berwenang sesuai kebutuhan tugas. Kami juga dapat membagikan data terbatas kepada penyedia layanan pendukung, seperti penyedia layanan hosting dan basis data, yang terikat kewajiban kerahasiaan, serta kepada instansi pemerintah atau penegak hukum apabila diwajibkan oleh peraturan yang berlaku.',
    ],
  },
  {
    title: 'Penyimpanan dan Keamanan Data',
    items: [
      'Kami menerapkan langkah teknis dan organisasi yang wajar untuk melindungi data pribadi Anda, antara lain enkripsi kata sandi, penggunaan token akses yang berlaku terbatas, pembatasan hak akses, serta pencatatan aktivitas sistem.',
      'Data disimpan pada server basis data dengan akses terbatas dan koneksi yang dibatasi hanya untuk petugas berwenang.',
      'Meskipun demikian, tidak ada metode transmisi atau penyimpanan data di internet yang sepenuhnya aman. Kami tetap berupaya maksimal untuk mengurangi risiko akses, perubahan, atau pengungkapan data yang tidak sah.',
      'Anda wajib menjaga kerahasiaan kata sandi dan segera menghubungi kami jika mengetahui adanya akses tidak sah pada akun Anda.',
    ],
  },
  {
    title: 'Retensi Data',
    paragraphs: [
      'Data pribadi dan data transaksi disimpan selama akun Anda aktif dan untuk jangka waktu tertentu setelahnya, sesuai kebutuhan penyelesaian administrasi, audit, serta kewajiban hukum yang berlaku.',
      'Setelah jangka waktu penyimpanan berakhir, data pribadi akan dihapus atau dianonimkan sedemikian rupa sehingga tidak dapat lagi dikaitkan dengan individu tertentu.',
    ],
  },
  {
    title: 'Hak Anda sebagai Subjek Data',
    items: [
      'Memperoleh informasi mengenai identitas pengelola data, dasar hukum, dan tujuan pemrosesan data pribadi Anda.',
      'Mengakses dan memperoleh salinan data pribadi Anda yang kami simpan.',
      'Meminta pembaruan atau perbaikan atas data pribadi yang tidak akurat atau tidak lengkap.',
      'Meminta penghapusan data pribadi Anda, dengan memperhatikan batas ketentuan hukum dan kewajiban retensi yang berlaku.',
      'Meminta pembatasan atau menarik kembali persetujuan atas pemrosesan data pribadi Anda.',
      'Mengajukan keberatan atas keputusan yang bersifat otomatis yang berdampak signifikan terhadap Anda.',
      'Mengajukan gugatan atau pengaduan kepada lembaga pengawas pelindungan data pribadi apabila merasa haknya dilanggar.',
    ],
  },
  {
    title: 'Cookie dan Teknologi Serupa',
    paragraphs: [
      'Kami menggunakan cookie yang bersifat fungsional untuk menjaga sesi masuk Anda. Cookie refresh token kami disetel sebagai cookie yang hanya dapat diakses oleh server (httpOnly) dan dibatasi hanya untuk alamat API kami, sehingga tidak dapat dibaca oleh skrip di sisi peramban.',
      'Token akses sementara disimpan di memori peramban dan tidak dipersistenkan. Kami tidak menggunakan cookie untuk keperluan periklanan pihak ketiga. Anda dapat mengatur peramban untuk menolak cookie, namun sebagian fitur layanan seperti masuk ke akun tidak akan berfungsi tanpa cookie fungsional.',
    ],
  },
  {
    title: 'Data Anak',
    paragraphs: [
      'Layanan SIMBAS ditujukan untuk pengguna yang berusia minimal 17 tahun. Apabila Anda berusia di bawah 17 tahun, pendaftaran hanya diperbolehkan dengan sepengetahuan dan persetujuan orang tua atau wali yang sah.',
      'Apabila kami mengetahui adanya data pribadi anak yang dikumpulkan tanpa persetujuan orang tua atau wali, kami akan menghapus data tersebut secara wajar.',
    ],
  },
  {
    title: 'Perubahan Kebijakan Privasi',
    paragraphs: [
      'Kebijakan Privasi ini dapat diperbarui sewaktu-waktu untuk menyesuaikan dengan perkembangan layanan maupun perubahan peraturan yang berlaku.',
      'Versi terbaru akan selalu ditampilkan pada halaman ini beserta tanggal pembaruannya. Untuk perubahan yang bersifat material, kami akan berupaya memberitahukannya melalui email atau pemberitahuan di dalam aplikasi.',
    ],
  },
  {
    title: 'Kontak dan Pengaduan',
    paragraphs: [
      'Apabila Anda memiliki pertanyaan, permintaan, atau pengaduan terkait pelindungan data pribadi, silakan menghubungi kami melalui email support@simbas.id atau info@simbas.id, telepon +62 812-3456-7890, atau kirimkan surat ke Jl. Lingkungan Hijau No. 123, Jakarta Selatan 12345.',
      'Kami akan menindaklanjuti setiap permintaan dalam jangka waktu yang wajar sesuai ketentuan peraturan pelindungan data pribadi yang berlaku.',
    ],
  },
];

export default function Privacy() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <header className="border-b border-white/60 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="rounded-lg bg-gradient-to-r from-green-500 to-blue-500 p-1.5">
              <Recycle className="h-5 w-5 text-white" />
            </div>
            <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text font-bold text-transparent">
              SIMBAS
            </span>
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-green-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke pendaftaran
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10">
        <article className="rounded-3xl bg-white p-6 shadow-xl sm:p-10">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Kebijakan Privasi</h1>
              <p className="text-sm text-gray-400">Terakhir diperbarui: 31 Desember 2026</p>
            </div>
          </div>

          <p className="mt-6 leading-relaxed text-gray-600">
            Dokumen ini menjelaskan jenis data pribadi yang kami kumpulkan, alasan kami
            mengumpulkannya, dan cara kami melindunginya ketika Anda menggunakan layanan bank sampah
            digital SIMBAS.
          </p>

          <nav aria-label="Daftar isi" className="mt-8 rounded-2xl bg-gray-50 p-5">
            <p className="mb-3 text-sm font-semibold text-gray-700">Daftar isi</p>
            <ol className="space-y-1.5 text-sm">
              {PRIVACY_SECTIONS.map((section, index) => (
                <li key={section.title}>
                  <a href={`#bagian-${index + 1}`} className="text-blue-700 hover:underline">
                    {index + 1}. {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-10 space-y-10">
            {PRIVACY_SECTIONS.map((section, index) => (
              <section key={section.title} id={`bagian-${index + 1}`} className="scroll-mt-24">
                <h2 className="text-lg font-semibold text-gray-900">
                  {index + 1}. {section.title}
                </h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-3 leading-relaxed text-gray-600">
                    {paragraph}
                  </p>
                ))}
                {section.items && (
                  <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-gray-600 marker:text-blue-500">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
            <p className="text-sm text-gray-400">
              Data Anda kami jaga sesuai ketentuan pelindungan data pribadi.
            </p>
            <Link
              to="/syarat-ketentuan"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline"
            >
              Baca Syarat dan Ketentuan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-700">
            Catatan: dokumen ini merupakan contoh kebijakan privasi untuk keperluan pengembangan
            aplikasi SIMBAS dan sebaiknya ditinjau oleh penasihat hukum sebelum digunakan secara
            komersial.
          </p>
        </article>
      </main>
    </div>
  );
}
