# Warung UMKM

Aplikasi kasir sederhana untuk warung/UMKM: kelola menu & stok, proses pesanan, dan lihat riwayat transaksi.

- **Frontend:** React 19 + Vite + Tailwind CSS (`FRONT_END/`)
- **Backend:** NestJS + PostgreSQL + Prisma (`backend/`)

## Menjalankan proyek

```bash
# Backend
cd backend
npm install
cp .env.example .env            # sesuaikan DATABASE_URL & JWT_SECRET
npx prisma migrate dev
npm run start:dev               # http://localhost:3000

# Frontend (terminal lain)
cd FRONT_END
npm install
npm run dev                     # http://localhost:5173
```

---

## Tugas 12: Testing & Optimisasi Performa

### 1. Fungsi yang diuji (kontrak fungsi)

Tiga fungsi JavaScript murni dipindahkan dari komponen ke `FRONT_END/src/utils/` supaya bisa diuji tanpa merender komponen.

| Fungsi | File | Seharusnya | Kasus salah/tepi |
|---|---|---|---|
| `hitungTotalPesanan(items)` | `utils/pesanan.js` | Mengembalikan jumlah `harga × jumlah` semua item. Dipakai di Dashboard, Pesanan, dan Riwayat. | Array kosong menghasilkan `0`. Harga/jumlah negatif atau bukan angka melempar `RangeError`. Input bukan array melempar `TypeError`. |
| `formatTanggal(iso, { pendek })` | `utils/tanggal.js` | `"2026-12-14"` → `"14 Desember 2026"`. Dengan `pendek: true` → `"14 Des 2026"`. | Format salah, bukan string, atau tanggal yang tidak ada (30 Februari, bulan 13) menghasilkan `"-"`, bukan `undefined`/`NaN`. |
| `validasiRegistrasi(data)` | `utils/validasi.js` | Mengembalikan `{}` jika data form daftar valid. Aturannya sama dengan `RegisterDto` di backend. | Mengembalikan pesan error per kolom: nama kosong/< 3 karakter, email tidak valid, kata sandi < 8 atau > 72 karakter, konfirmasi tidak sama. |

### 2. Unit test (Vitest, pola Arrange-Act-Assert)

| File test | Jumlah test | Isi |
|---|---|---|
| `src/utils/pesanan.test.js` | 6 | 1 happy path, 2 edge case (kosong, jumlah 0), 3 input tidak valid |
| `src/utils/tanggal.test.js` | 5 | 2 happy path (panjang & pendek), 1 edge case (kabisat), 2 input tidak valid |
| `src/utils/validasi.test.js` | 6 | 1 happy path, 2 edge case batas 8 karakter, 3 input tidak valid |

Menjalankan test:

```bash
cd FRONT_END
npm install
npm test            # sekali jalan
npm run test:watch  # mode watch
```

Hasil: **3 file test, 17 test, semua lulus.** Screenshot: `docs/screenshots/tugas-12/01-hasil-test.png`

![Hasil unit test](docs/screenshots/tugas-12/01-hasil-test.png)

### 3. Audit performa (Lighthouse)

Audit dijalankan pada **build produksi** halaman utama (`/`), bukan dev server:

```bash
cd FRONT_END
npm run build
npm run preview     # http://localhost:4173
```

Lalu di Chrome: DevTools → tab **Lighthouse** → mode *Navigation*, perangkat *Mobile*, kategori *Performance* → **Analyze page load**. Gunakan jendela Incognito agar ekstensi tidak memengaruhi skor.

| | Sebelum | Sesudah |
|---|---|---|
| Skor Performance | _isi_ | _isi_ |
| First Contentful Paint | _isi_ | _isi_ |
| Largest Contentful Paint | _isi_ | _isi_ |
| Total Blocking Time | _isi_ | _isi_ |
| Total ukuran unduhan halaman utama | ±941 KiB | ±93 KiB |

Rekomendasi teratas Lighthouse sebelum optimisasi:

1. **Avoid enormous network payloads.** Favicon memakai foto PNG 700×700 berukuran 848 KB, jadi ikut terunduh di setiap halaman.
2. **Eliminate render-blocking resources.** Font Google dimuat dengan `@import` di dalam CSS, sehingga browser baru menemukannya setelah CSS selesai diunduh.
3. **Reduce unused JavaScript.** Semua halaman dan seluruh ikon ionicons ada dalam satu bundle besar, padahal halaman utama tidak memakainya.

Screenshot: `docs/screenshots/tugas-12/02-lighthouse-sebelum.png` dan `03-lighthouse-sesudah.png`

![Lighthouse sebelum](docs/screenshots/tugas-12/02-lighthouse-sebelum.png)
![Lighthouse sesudah](docs/screenshots/tugas-12/03-lighthouse-sesudah.png)

### 4. Optimisasi yang diterapkan

**a. Optimisasi gambar**
- `momo masak.png` (700×700, 848 KB) dikompres menjadi `momo-masak.webp` (640×640, 42 KB, sekitar 95% lebih kecil). Ukurannya sesuai tampilan kartu promo (lebar ±300 px, cukup untuk layar 2×).
- Tag `<img>` di `RegisterPromo.jsx` diberi `loading="lazy"`, `decoding="async"`, serta `width`/`height` agar layout tidak bergeser (CLS).
- Favicon diganti dengan `public/favicon.png` 48×48 (2 KB) dan `type` yang benar.

**b. Menghindari render ulang berlebihan (`useMemo`, `useCallback`, `React.memo`)**
- `Riwayat.jsx`: pembuatan daftar transaksi, pengurutan, filter periode, dan total penjualan dibungkus `useMemo`. Membuka/menutup modal detail atau berpindah halaman pagination tidak lagi menghitung ulang semuanya.
- `DashboardPage.jsx`: total pendapatan dan daftar pesanan aktif memakai `useMemo`.
- `Menu.jsx`: statistik menu dan hasil pencarian memakai `useMemo`. `bukaFormEdit` memakai `useCallback`, dan `MenuCard` dibungkus `React.memo`, sehingga kartu menu tidak ikut render ulang saat pengguna mengetik di kolom pencarian.

**c. Debouncing pada input pencarian**
- Halaman Menu mendapat kolom **Cari menu** (nama, kategori, deskripsi). Hook `src/hooks/useDebounce.js` menunda filter sampai pengguna berhenti mengetik selama 300 ms, jadi daftar tidak difilter dan dirender ulang di setiap ketikan.

**d. Tambahan, sesuai rekomendasi Lighthouse**
- **Code splitting:** halaman selain landing dimuat dengan `React.lazy` + `Suspense`, dan ikon ionicons hanya didaftarkan di halaman yang memakainya. Bundle JavaScript utama turun dari 361 KB menjadi 268 KB.
- **Font tidak lagi render-blocking berantai:** Google Fonts dipindah dari `@import` di CSS ke `<link>` + `preconnect` di `index.html`, dan hanya memuat ketebalan yang dipakai (400–800).
- `<html lang="id">` dan `meta description` ditambahkan.

### 5. Kenapa perubahan ini berdampak

Sebagian besar beban halaman utama sebelumnya adalah favicon 848 KB dan bundle JavaScript yang berisi semua halaman. Setelah gambar dikompres dan kode dipecah per halaman, total unduhan halaman utama turun dari ±941 KiB menjadi ±93 KiB. Akibatnya konten tampil lebih cepat (FCP/LCP), terutama di jaringan seluler yang disimulasikan Lighthouse. `useMemo`, `useCallback`, `React.memo`, dan debounce tidak banyak mengubah skor halaman utama, karena halaman itu tidak memakai fitur tersebut. Dampaknya terasa saat aplikasi dipakai: halaman Menu dan Riwayat tetap responsif ketika data menu atau transaksi bertambah banyak.

### 6. Tampilan mobile & desktop

![Desktop](docs/screenshots/tugas-12/04-desktop.png)
![Mobile](docs/screenshots/tugas-12/05-mobile.png)
