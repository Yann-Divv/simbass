# SIMBAS - Bank Sampah Digital

Platform digital bank sampah: masyarakat menukar sampah menjadi saldo tabungan.
Repositori ini disusun sebagai **monorepo** berisi aplikasi frontend dan backend.

## Deskripsi

SIMBAS memudahkan masyarakat menukar sampah menjadi tabungan. Dengan teknologi
digital, pengelolaan sampah menjadi lebih terukur, transparan, dan bernilai ekonomi.

## Teknologi

**Backend** (`server/`)
- Express 5 + TypeScript
- Prisma ORM + PostgreSQL
- Zod (validasi environment/request)
- JWT (access token + refresh token via httpOnly cookie)

**Frontend** (`client/`)
- Vite + React + TypeScript
- React Router
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- Axios

**Infrastruktur**
- Docker Compose (PostgreSQL + Adminer)

## Struktur

```
simbas-website/
├── client/               # Frontend (Vite + React)
│   └── src/
│       ├── pages/        # Landing, Login, Dashboard, Admin, Ledger, Deposits, Withdrawals, Pickups, Nasabah, WasteTypes, Reports, Points
│       ├── components/   # ProtectedRoute, AppShell, ErrorBoundary
│       ├── context/      # AuthContext
│       ├── lib/          # axios instance, format, tipe
│       └── App.tsx       # definisi routing
├── server/               # Backend (Express + Prisma)
│   ├── prisma/           # schema.prisma, migrations/, seed.ts
│   └── src/
│       ├── config/       # validasi env
│       ├── lib/          # Prisma client, logger (pino)
│       ├── schemas/      # validasi Zod
│       ├── services/     # logika bisnis (auth, deposit, ledger, pickup)
│       ├── middlewares/  # auth (RBAC), errorHandler, notFound, rateLimit
│       └── routes/       # definisi endpoint
├── package.json          # script monorepo (dev, build, lint, format)
├── docker-compose.yml    # PostgreSQL + Adminer
└── README.md
```

## Prasyarat

- Node.js 20+
- Docker & Docker Compose

## Menjalankan (development)

1. **Siapkan database** (pilih salah satu)

   **Opsi A — Docker**

   ```bash
   docker compose up -d
   ```

   PostgreSQL tersedia di `localhost:5433` (user/pass/db: `simbas`), Adminer di http://localhost:8080.
   Port 5433 dipakai agar tidak bentrok dengan PostgreSQL lokal di 5432. Konfigurasi ini sudah
   sesuai dengan `server/.env.example`.

   **Opsi B — PostgreSQL lokal**

   Gunakan PostgreSQL yang sudah terpasang (mis. port `5432`), lalu sesuaikan `DATABASE_URL` di
   `server/.env`, contoh: `postgresql://USER:PASSWORD@localhost:5432/simbas?schema=public`.
   Pastikan database `simbas` sudah dibuat (`CREATE DATABASE simbas;`).

2. **Backend**
   ```bash
   cd server
   npm install
   cp .env.example .env          # sesuaikan jika perlu
   npm run prisma:generate       # generate Prisma Client
   npm run prisma:migrate        # terapkan skema ke database
   npm run prisma:seed           # isi data awal (unit, jenis sampah, user demo)
   npm run dev                   # http://localhost:4000
   ```
   Cek kesehatan API: `GET http://localhost:4000/api/health` dan `/api/health/db`.

   **Akun demo** (dibuat oleh seed, password: `password123`):

   | Email              | Role    |
   | ------------------ | ------- |
   | admin@simbas.id    | ADMIN   |
   | petugas@simbas.id  | PETUGAS |
   | nasabah@simbas.id  | NASABAH |

3. **Frontend**
   ```bash
   cd client
   npm install
   npm run dev               # http://localhost:5173
   ```
   Request ke `/api` otomatis diproxy ke backend (lihat `client/vite.config.ts`).

## Perintah Monorepo

`package.json` di root merangkum perintah `client` + `server` (memakai `concurrently`
untuk menjalankan keduanya sekaligus). Jalankan `npm install` di root sekali untuk
memasang `concurrently`, lalu:

| Perintah                 | Kegunaan                                                    |
| ------------------------ | ----------------------------------------------------------- |
| `npm run install:all`    | Pasang dependensi `server` dan `client`                     |
| `npm run dev`            | Jalankan backend (:4000) + frontend (:5173) bersamaan       |
| `npm run build`          | Build `server` (tsc) lalu `client` (tsc + vite build)       |
| `npm run lint`           | Jalankan ESLint di `server` lalu `client`                   |
| `npm run lint:fix`       | ESLint dengan perbaikan otomatis                            |
| `npm run format`         | Rapikan format kode (Prettier) di `server` + `client`       |
| `npm run format:check`   | Periksa kepatuhan format tanpa mengubah berkas              |

Setiap paket tetap bisa dijalankan langsung dari direktorinya (mis. `cd server && npm run dev`).

## Kualitas Kode

- **ESLint (flat config)** di `server/eslint.config.js` dan `client/eslint.config.js`
  (`typescript-eslint`; untuk `client` ditambah aturan React Hooks & React Refresh).
- **Prettier** dengan konfigurasi seragam (`.prettierrc.json`): kutip tunggal, titik koma,
  lebar 100, dan trailing comma.
- **TypeScript** dipatok ke **6.x** pada `client` maupun `server` agar seragam dan kompatibel
  dengan `typescript-eslint` (paket ini belum mendukung TypeScript 7).
- **Error Boundary** di sisi klien menangkap error saat render dan menampilkan fallback,
  bukan layar kosong.

## Model Data

Skema Prisma ada di `server/prisma/schema.prisma`. Ringkasannya:

| Model           | Keterangan                                                                 |
| --------------- | -------------------------------------------------------------------------- |
| `User`          | Pengguna dengan role `NASABAH` / `PETUGAS` / `ADMIN`; `balance` sebagai cache |
| `Unit`          | Unit bank sampah (lokasi operasional)                                      |
| `WasteType`     | Jenis sampah beserta `pricePerKg`                                          |
| `Deposit`       | Transaksi setoran sampah (kode, total berat, total nilai, petugas)         |
| `DepositItem`   | Rincian per jenis sampah dalam satu setoran                                |
| `Withdrawal`    | Pengajuan penarikan saldo oleh nasabah                                     |
| `LedgerEntry`   | Buku besar saldo; **sumber kebenaran** saldo (`balanceAfter`)              |
| `PointEntry`    | Buku poin reward; **sumber kebenaran** poin (`balanceAfter`)               |
| `PickupRequest` | Permintaan penjemputan sampah ke alamat nasabah                            |
| `RefreshToken`  | Sesi refresh token (hash SHA-256) untuk rotasi & pencabutan sesi           |

**Arsitektur saldo (ledger-based):** setiap perubahan saldo dicatat sebagai baris
`LedgerEntry` (tipe `DEPOSIT` / `WITHDRAWAL` / `BONUS` / `ADJUSTMENT`) beserta
`balanceAfter`. Kolom `User.balance` hanya cache untuk mempercepat pembacaan dan
selalu diperbarui bersama entri ledger di dalam satu `prisma.$transaction`,
sehingga integritas dan transparansi saldo terjaga.

**Arsitektur poin (reward):** poin dicatat sebagai baris `PointEntry` (paralel dengan
`LedgerEntry`, terpisah dari saldo rupiah) beserta `balanceAfter`. Poin diperoleh
otomatis dari setoran dengan rasio **1 poin per Rp1.000** nilai setoran
(`Math.floor(totalAmount / 1000)`). Kolom `User.points` hanya cache; penambahan poin
dan entri `PointEntry` ditulis dalam transaksi setoran yang sama.

## API

Semua endpoint di bawah ini berada di prefix `/api`.

### Autentikasi & RBAC

| Method | Endpoint         | Akses              | Keterangan                                              |
| ------ | ---------------- | ------------------ | ------------------------------------------------------- |
| POST   | `/auth/register` | Publik             | Daftar nasabah baru; mengembalikan access token + user  |
| POST   | `/auth/login`    | Publik             | Masuk; set refresh token (cookie httpOnly) + access token |
| POST   | `/auth/refresh`  | Butuh cookie       | Rotasi refresh token; set access token baru (deteksi reuse) |
| POST   | `/auth/logout`   | Publik             | Cabut refresh token di DB + hapus cookie                |
| GET    | `/auth/me`       | Terautentikasi     | Data pengguna yang sedang masuk                         |
| GET    | `/users`         | PETUGAS / ADMIN    | Daftar pengguna; dapat difilter `?role=NASABAH`        |

Autentikasi memakai **access token JWT** (dikirim via header `Authorization: Bearer <token>`,
disimpan di memori frontend) dan **refresh token JWT** di cookie `httpOnly` (path `/api/auth`).
Middleware `requireAuth` memvalidasi access token, sedangkan `requireRole(...)` membatasi endpoint
berdasarkan role (`NASABAH` / `PETUGAS` / `ADMIN`). Endpoint `login`/`register` dilindungi
**rate limiting** (10 permintaan/menit per IP).

**Refresh token rotation:** setiap refresh token disimpan sebagai hash SHA-256 di tabel
`RefreshToken`. Saat `/auth/refresh` dipanggil, token lama langsung dicabut dan token baru
diterbitkan. Bila token yang **sudah dicabut** dipakai kembali (indikasi pencurian token),
seluruh sesi pengguna dicabut. `logout` mencabut token aktif di database, bukan sekadar
menghapus cookie.

### Pagination (cursor)

Semua endpoint daftar yang mengembalikan banyak baris memakai **pagination berbasis cursor**:

- Query: `?cursor=<id>&limit=<1..100>` (`limit` default `20`). Permintaan pertama tanpa `cursor`.
- Respons menyertakan `nextCursor`: sebuah string id untuk halaman berikutnya, atau `null` bila
  sudah di halaman terakhir.
- Contoh: `GET /api/deposits?limit=20`, lalu `GET /api/deposits?cursor=<nextCursor>&limit=20`.

Endpoint ber-cursor: `GET /deposits`, `GET /withdrawals`, `GET /ledger`, `GET /points`,
`GET /pickups`. Gunakan `nextCursor` dari respons sebagai `cursor` pada permintaan berikutnya
sampai bernilai `null`.

### Transaksi (setoran, penarikan & saldo)

| Method | Endpoint             | Akses             | Keterangan                                                        |
| ------ | -------------------- | ----------------- | ----------------------------------------------------------------- |
| GET    | `/waste-types`       | Terautentikasi    | Jenis sampah; nasabah hanya melihat yang aktif                    |
| GET    | `/deposits`          | Terautentikasi    | Daftar setoran; nasabah melihat miliknya, petugas/admin melihat semua |
| POST   | `/deposits`          | PETUGAS / ADMIN   | Catat setoran (nasabah, jenis sampah, berat) → update saldo + ledger |
| GET    | `/deposits/:id`      | Terautentikasi    | Detail satu setoran (nasabah hanya miliknya)                      |
| POST   | `/deposits/:id/cancel` | PETUGAS / ADMIN | Batalkan setoran → tarik kembali saldo + poin + entri ledger `ADJUSTMENT` |
| GET    | `/withdrawals`       | Terautentikasi    | Daftar penarikan; nasabah melihat miliknya, petugas/admin melihat semua |
| POST   | `/withdrawals`       | PETUGAS / ADMIN   | Catat penarikan saldo → potong saldo + ledger                     |
| GET    | `/withdrawals/:id`   | Terautentikasi    | Detail satu penarikan (nasabah hanya miliknya)                    |
| POST   | `/withdrawals/:id/cancel` | PETUGAS / ADMIN | Batalkan penarikan → kembalikan saldo + entri ledger `ADJUSTMENT` |
| GET    | `/ledger`            | Terautentikasi    | Riwayat saldo (buku besar); petugas/admin dapat filter `?userId=` |

Contoh membuat setoran (`POST /api/deposits`):

```json
{
  "userId": "<id-nasabah>",
  "note": "Setoran rutin mingguan",
  "items": [
    { "wasteTypeId": "<id-jenis-sampah>", "weight": 3.5 }
  ]
}
```

Contoh mencatat penarikan (`POST /api/withdrawals`):

```json
{
  "userId": "<id-nasabah>",
  "amount": 10000,
  "method": "Tunai",
  "note": "Penarikan tunai di kantor"
}
```

Setiap setoran & penarikan dijalankan dalam satu transaksi database:

- **Setoran** membuat `Deposit` + `DepositItem`, menambah `User.balance` secara atomik
  (`increment`), menulis satu `LedgerEntry` (`type: DEPOSIT`) sebagai sumber kebenaran saldo,
  serta menambah `User.points` + satu `PointEntry` (1 poin per Rp1.000) di transaksi yang sama.
- **Penarikan** memotong `User.balance` secara atomik dengan pengecekan saldo cukup
  (`updateMany ... where balance >= amount`, mencegah saldo negatif), lalu menulis satu
  `LedgerEntry` (`type: WITHDRAWAL`, `amount` negatif). Saldo berkurang seketika saat petugas
  mencatat penarikan.
- **Pembatalan setoran** (`POST /deposits/:id/cancel`) menarik kembali saldo (`balance >= totalAmount`)
  dan poin yang pernah diberikan, menulis `LedgerEntry`/`PointEntry` pembalik, lalu mengubah status
  setoran menjadi `CANCELLED` — semuanya atomik. Gagal bila saldo/poin nasabah tidak mencukupi.
- **Pembatalan penarikan** (`POST /withdrawals/:id/cancel`) mengembalikan saldo ke nasabah,
  menulis `LedgerEntry` pembalik (`type: ADJUSTMENT`, `amount` positif), dan mengubah status
  penarikan menjadi `CANCELLED`.

Operasi tulis menerima target hanya untuk pengguna berrole `NASABAH` (petugas/admin tidak dapat
menjadi tujuan setoran/penarikan). Kode transaksi (`SET-`/`WDR-`/`PKP-`) dibuat dengan CSPRNG dan
diulang otomatis bila terjadi tabrakan.

### Penjemputan sampah

| Method | Endpoint         | Akses           | Keterangan                                                             |
| ------ | ---------------- | --------------- | ---------------------------------------------------------------------- |
| POST   | `/pickups`       | Terautentikasi  | Ajukan penjemputan; nasabah untuk dirinya, petugas/admin untuk nasabah |
| GET    | `/pickups`       | Terautentikasi  | Daftar permintaan; dapat difilter `?status=` dan `?userId=`            |
| PATCH  | `/pickups/:id`   | PETUGAS / ADMIN | Ubah `status` (`PENDING`→`SCHEDULED`→`COMPLETED`/`CANCELLED`), jadwal  |
| GET    | `/pickups/:id`   | Terautentikasi  | Detail satu permintaan (nasabah hanya miliknya)                        |

Contoh mengajukan penjemputan (`POST /api/pickups`):

```json
{
  "address": "Jl. Melati No. 10, RT 02/RW 05",
  "scheduledAt": "2026-12-31T09:00:00.000Z",
  "note": "Sampah kardus dan botol plastik"
}
```

Permintaan baru berstatus `PENDING`; petugas/admin menetapkan jadwal dan mengubah statusnya.
Perubahan status mengikuti **alur yang tervalidasi** (state machine):

- `PENDING` → `SCHEDULED` atau `CANCELLED`
- `SCHEDULED` → `COMPLETED` atau `CANCELLED`
- `COMPLETED` dan `CANCELLED` bersifat final (tidak dapat diubah lagi)

Transisi di luar alur tersebut ditolak dengan `400`.

### Master data (jenis sampah & nasabah)

| Method | Endpoint           | Akses           | Keterangan                                            |
| ------ | ------------------ | --------------- | ----------------------------------------------------- |
| POST   | `/waste-types`     | ADMIN           | Tambah jenis sampah (nama, harga/kg, satuan, status)  |
| PATCH  | `/waste-types/:id` | ADMIN           | Ubah jenis sampah / aktif-nonaktifkan                 |
| GET    | `/users?role=`     | PETUGAS / ADMIN | Daftar pengguna (mis. `?role=NASABAH`) untuk kelola   |

Jenis sampah tidak dihapus melainkan dinonaktifkan (`isActive: false`) agar riwayat
setoran lama tetap utuh. Nama jenis sampah unik (duplikat → `409`).

### Laporan & statistik

| Method | Endpoint            | Akses           | Keterangan                                                        |
| ------ | ------------------- | --------------- | ----------------------------------------------------------------- |
| GET    | `/reports/summary`  | PETUGAS / ADMIN | Ringkasan: total setoran (jumlah/berat/nilai), penarikan, saldo bersih, jumlah nasabah, jenis aktif, tren setoran 30 hari, jenis sampah teratas, status penjemputan |

`GET /api/reports/summary` mengembalikan objek `summary` siap pakai untuk dashboard:

```json
{
  "totals": {
    "deposits": { "count": 2, "weight": 6.5, "amount": 10000 },
    "withdrawals": { "count": 1, "amount": 3000 },
    "netAmount": 7000
  },
  "nasabahCount": 3,
  "activeWasteTypes": 6,
  "pickupsByStatus": { "PENDING": 1, "SCHEDULED": 0, "COMPLETED": 1, "CANCELLED": 0 },
  "depositsByDay": [{ "date": "2026-12-30", "count": 2, "weight": 6.5, "amount": 10000 }],
  "topWasteTypes": [{ "name": "Botol Kaca", "weight": 3.5, "amount": 5000 }]
}
```

### Poin & reward

| Method | Endpoint   | Akses          | Keterangan                                                          |
| ------ | ---------- | -------------- | ------------------------------------------------------------------- |
| GET    | `/points`  | Terautentikasi | Total & riwayat poin; nasabah melihat miliknya, petugas/admin dapat filter `?userId=` |

Poin diperoleh **otomatis dari setoran** (1 poin per Rp1.000 nilai setoran). Contoh respons:

```json
{
  "user": { "id": "<id-nasabah>", "name": "Budi", "points": 10 },
  "entries": [
    {
      "id": "<id-entri>",
      "amount": 10,
      "balanceAfter": 10,
      "description": "Poin dari setoran DEP-20261230-0001",
      "createdAt": "2026-12-30T15:20:00.000Z"
    }
  ],
  "nextCursor": null
}
```

Saat ini poin bersifat akumulatif (belum ada penukaran hadiah); `PointEntry` disiapkan
sebagai basis modul penukaran reward berikutnya.

## Selanjutnya

- Modul penukaran poin/reward (katalog hadiah, penukaran), notifikasi, dan ekspor laporan (CSV/PDF)
- (Opsional) CRUD nasabah oleh admin

## Lisensi

Proyek ini untuk keperluan edukasi dan pengembangan.
