import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Recycle, ScrollText } from 'lucide-react';

interface LegalSection {
  title: string;
  paragraphs?: string[];
  items?: string[];
}

const TERMS_SECTIONS: LegalSection[] = [
  {
    title: 'Penerimaan Ketentuan',
    paragraphs: [
      'Selamat datang di SIMBAS (Sistem Informasi Bank Sampah). Syarat dan Ketentuan ini merupakan perjanjian yang mengikat secara hukum antara Anda ("Pengguna", "Nasabah") dengan pengelola SIMBAS ("kami") mengenai penggunaan aplikasi dan layanan bank sampah digital kami.',
      'Dengan mencentang kotak persetujuan pada saat pendaftaran, mengakses, atau menggunakan layanan SIMBAS, Anda menyatakan telah membaca, memahami, dan menyetujui seluruh isi Syarat dan Ketentuan ini. Apabila Anda tidak menyetujui sebagian atau seluruh ketentuan ini, mohon untuk tidak menggunakan layanan kami.',
    ],
  },
  {
    title: 'Definisi',
    items: [
      'SIMBAS adalah aplikasi bank sampah digital yang memfasilitasi pencatatan setoran sampah, pengelolaan saldo tabungan, poin reward, dan permintaan penjemputan sampah.',
      'Nasabah adalah pengguna terdaftar yang menyetorkan sampah dan memiliki saldo tabungan pada SIMBAS.',
      'Petugas adalah pengguna terdaftar yang bertugas mencatat, memverifikasi, dan memproses transaksi setoran, penarikan, serta penjemputan sampah.',
      'Saldo adalah nilai rupiah hasil konversi setoran sampah yang tercatat pada buku besar (ledger) akun Anda.',
      'Poin adalah reward non-tunai yang diperoleh dari aktivitas setoran dan dapat ditukarkan sesuai ketentuan program yang berlaku.',
      'Unit Bank Sampah adalah lokasi fisik tempat sampah disetorkan, ditimbang, dan diverifikasi oleh petugas.',
    ],
  },
  {
    title: 'Pendaftaran Akun',
    items: [
      'Anda wajib memberikan informasi yang benar, akurat, lengkap, dan terbaru pada saat mendaftar, termasuk nama lengkap, alamat email, dan nomor telepon.',
      'Satu nomor telepon dan satu alamat email hanya dapat digunakan untuk satu akun nasabah, kecuali ditentukan lain oleh pengelola.',
      'Anda bertanggung jawab penuh atas kerahasiaan kata sandi dan seluruh aktivitas yang terjadi pada akun Anda.',
      'Anda wajib berusia minimal 17 tahun atau telah memperoleh persetujuan dari orang tua/wali yang sah apabila berusia di bawah 17 tahun.',
      'Kami berhak menolak, menangguhkan, atau membatalkan pendaftaran akun apabila ditemukan data yang tidak benar, akun ganda, atau indikasi penyalahgunaan.',
    ],
  },
  {
    title: 'Layanan SIMBAS',
    paragraphs: [
      'SIMBAS menyediakan layanan pencatatan setoran sampah, pengelolaan saldo dan poin, pengajuan penarikan saldo, permintaan penjemputan sampah, serta laporan aktivitas transaksi.',
      'Layanan dapat diakses melalui peramban web pada perangkat yang terhubung ke internet. Kami berhak menambah, mengubah, atau menghentikan sebagian layanan sewaktu-waktu dengan pemberitahuan terlebih dahulu, kecuali dalam keadaan mendesak.',
    ],
  },
  {
    title: 'Setoran Sampah dan Penilaian Harga',
    items: [
      'Setoran sampah hanya dicatat dan diverifikasi oleh petugas pada unit bank sampah yang berwenang. Setoran yang belum diverifikasi berstatus menunggu (pending).',
      'Berat sampah ditentukan berdasarkan hasil penimbangan petugas pada saat serah terima dan merupakan nilai yang sah.',
      'Harga per kilogram mengikuti daftar harga jenis sampah yang berlaku pada saat transaksi dicatat dan dapat berubah dari waktu ke waktu sesuai kondisi pasar.',
      'Sampah yang disetorkan harus bersih, telah dipilah sesuai jenisnya, dan tidak mengandung bahan berbahaya serta beracun (B3) yang tidak diterima oleh layanan kami.',
      'Kami berhak menolak sampah yang tidak sesuai ketentuan, terkontaminasi, atau tidak memenuhi standar kualitas yang berlaku.',
    ],
  },
  {
    title: 'Saldo, Poin, dan Penarikan',
    items: [
      'Saldo Anda dihitung berdasarkan catatan buku besar (ledger) transaksi yang bersifat final dan menjadi sumber kebenaran atas seluruh mutasi saldo akun Anda.',
      'Poin reward diperoleh secara otomatis dari setiap setoran yang telah diverifikasi, dengan perhitungan 1 poin untuk setiap Rp1.000 nilai setoran, kecuali ditentukan lain pada program tertentu.',
      'Penarikan saldo hanya dapat diajukan untuk saldo yang tersedia dan telah melalui proses verifikasi oleh petugas.',
      'Pengajuan penarikan dapat berstatus menunggu, disetujui, ditolak, atau dibayarkan. Penarikan yang ditolak akan mengembalikan saldo ke akun Anda.',
      'Kami berhak meminta dokumen identitas tambahan untuk keperluan verifikasi sebelum memproses penarikan dalam jumlah tertentu.',
      'Saldo dan poin tidak dapat dipindahtangankan kepada pihak lain, tidak dapat diuangkan di luar mekanisme resmi SIMBAS, dan tidak menghasilkan bunga.',
    ],
  },
  {
    title: 'Layanan Penjemputan Sampah',
    items: [
      'Permintaan penjemputan diajukan melalui aplikasi dengan mencantumkan alamat lengkap dan perkiraan jenis serta jumlah sampah.',
      'Permintaan yang diterima akan dijadwalkan oleh petugas. Jadwal penjemputan dapat berubah karena kondisi cuaca, ketersediaan armada, atau keadaan di luar kendali kami.',
      'Anda wajib memastikan alamat penjemputan dapat diakses dan sampah telah dipilah serta dikemas dengan aman pada waktu yang disepakati.',
      'Permintaan penjemputan dapat dibatalkan sebelum status penjemputan berjalan. Pembatalan berulang tanpa alasan yang jelas dapat memengaruhi prioritas layanan Anda.',
    ],
  },
  {
    title: 'Kewajiban dan Larangan Pengguna',
    items: [
      'Pengguna dilarang memberikan data palsu, menyamar sebagai pihak lain, atau menggunakan identitas yang bukan miliknya.',
      'Pengguna dilarang mengakses, mengubah, atau merusak sistem SIMBAS, termasuk melakukan tindakan yang mengganggu keamanan dan ketersediaan layanan.',
      'Pengguna dilarang memanipulasi transaksi, berat sampah, harga, atau catatan saldo dengan cara apa pun, termasuk berkolusi dengan petugas.',
      'Pengguna dilarang menggunakan layanan SIMBAS untuk kegiatan pencucian uang, penipuan, atau tindakan lain yang melanggar hukum yang berlaku di Indonesia.',
      'Pengguna wajib menjaga ketertiban, kesopanan, dan menghormati petugas serta nasabah lain selama menggunakan layanan.',
    ],
  },
  {
    title: 'Hak Kekayaan Intelektual',
    paragraphs: [
      'Seluruh nama, logo, desain antarmuka, kode program, teks, dan materi lain yang terdapat pada aplikasi SIMBAS dilindungi oleh hak kekayaan intelektual dan tetap menjadi milik pengelola SIMBAS beserta pemegang haknya.',
      'Anda tidak diperkenankan menyalin, memodifikasi, menyebarluaskan, atau menggunakan materi tersebut untuk kepentingan komersial tanpa izin tertulis dari kami.',
    ],
  },
  {
    title: 'Penangguhan dan Penutupan Akun',
    items: [
      'Kami berhak menangguhkan atau menutup akun Anda apabila ditemukan pelanggaran terhadap Syarat dan Ketentuan ini, indikasi kecurangan, atau permintaan dari aparat penegak hukum yang berwenang.',
      'Dalam hal penutupan akun, saldo yang sah dan tidak terkait dengan tindak kecurangan akan diselesaikan sesuai mekanisme penarikan yang berlaku.',
      'Anda dapat mengajukan penutupan akun dengan menghubungi kami. Data transaksi tetap kami simpan sesuai ketentuan retensi data dan peraturan yang berlaku.',
    ],
  },
  {
    title: 'Batasan Tanggung Jawab',
    paragraphs: [
      'Layanan SIMBAS disediakan sebagaimana adanya (as is). Kami berupaya menjaga layanan tetap akurat dan tersedia, namun tidak menjamin layanan akan selalu bebas gangguan, kesalahan, atau sesuai dengan harapan Pengguna.',
      'Kami tidak bertanggung jawab atas kerugian tidak langsung, insidental, atau konsekuensial yang timbul dari penggunaan layanan, termasuk gangguan jaringan, perangkat, atau kelalaian Pengguna dalam menjaga kerahasiaan akun.',
      'Tanggung jawab kami atas kerugian yang timbul dari kelalaian kami dibatasi paling banyak sebesar nilai saldo yang tercatat pada akun Anda pada saat kejadian.',
    ],
  },
  {
    title: 'Perubahan Ketentuan',
    paragraphs: [
      'Kami dapat mengubah Syarat dan Ketentuan ini dari waktu ke waktu untuk menyesuaikan dengan perubahan layanan maupun peraturan yang berlaku.',
      'Versi terbaru akan selalu ditampilkan pada halaman ini beserta tanggal pembaruannya. Penggunaan layanan setelah tanggal pembaruan berarti Anda menyetujui ketentuan yang telah diubah.',
    ],
  },
  {
    title: 'Hukum yang Berlaku dan Penyelesaian Sengketa',
    paragraphs: [
      'Syarat dan Ketentuan ini tunduk pada hukum Republik Indonesia.',
      'Apabila timbul sengketa, para pihak sepakat untuk menyelesaikannya terlebih dahulu secara musyawarah dalam jangka waktu 30 (tiga puluh) hari kalender. Apabila tidak tercapai kesepakatan, sengketa dapat diselesaikan melalui pengadilan yang berwenang di wilayah Indonesia.',
    ],
  },
  {
    title: 'Kontak',
    paragraphs: [
      'Apabila Anda memiliki pertanyaan mengenai Syarat dan Ketentuan ini, silakan menghubungi kami melalui email info@simbas.id atau support@simbas.id, telepon +62 812-3456-7890, atau kunjungi kantor kami di Jl. Lingkungan Hijau No. 123, Jakarta Selatan 12345.',
    ],
  },
];

export default function Terms() {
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
            <div className="rounded-xl bg-green-50 p-2.5 text-green-600">
              <ScrollText className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Syarat dan Ketentuan</h1>
              <p className="text-sm text-gray-400">Terakhir diperbarui: 31 Desember 2026</p>
            </div>
          </div>

          <p className="mt-6 leading-relaxed text-gray-600">
            Dokumen ini mengatur hak dan kewajiban Anda sebagai nasabah serta ketentuan penggunaan
            seluruh layanan bank sampah digital SIMBAS. Mohon dibaca dengan saksama sebelum membuat
            akun.
          </p>

          <nav aria-label="Daftar isi" className="mt-8 rounded-2xl bg-gray-50 p-5">
            <p className="mb-3 text-sm font-semibold text-gray-700">Daftar isi</p>
            <ol className="space-y-1.5 text-sm">
              {TERMS_SECTIONS.map((section, index) => (
                <li key={section.title}>
                  <a href={`#bagian-${index + 1}`} className="text-green-700 hover:underline">
                    {index + 1}. {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-10 space-y-10">
            {TERMS_SECTIONS.map((section, index) => (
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
                  <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-gray-600 marker:text-green-500">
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
              Dengan mendaftar, Anda dianggap telah menyetujui dokumen ini.
            </p>
            <Link
              to="/kebijakan-privasi"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-green-600 hover:underline"
            >
              Baca Kebijakan Privasi
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-700">
            Catatan: dokumen ini merupakan contoh ketentuan layanan untuk keperluan pengembangan
            aplikasi SIMBAS dan sebaiknya ditinjau oleh penasihat hukum sebelum digunakan secara
            komersial.
          </p>
        </article>
      </main>
    </div>
  );
}
