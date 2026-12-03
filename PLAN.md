# PLAN.md - Catatan Kos (Web Pendataan Pembayaran Kos)

## 1. Tujuan & Fokus Utama
Aplikasi web **mobile-first** berbasis **Next.js (App Router, TypeScript, Tailwind CSS)** yang siap di-deploy ke **Vercel** untuk membantu orang tua (Ayah/Ibu) memantau penghuni kos yang belum bayar sewa setiap bulan dengan cepat, jelas, dan nyaman di layar HP.

## 2. Desain yang Diadaptasi dari Figma (`UI-UX-TEAM-3`)
- **Identitas Warna & Tipografi:** Botanical Forest Green (`#074337`, `#1F653E`, `#F3FBF6`, `#F8FFFD`), Warm Terracotta (`#97321B`, `#B64426`), dan font `Poppins` dari `Typography System` & `Colors`.
- **Navigasi Mobile-First + Desktop:**
  - Layar HP & Tablet: Header ringkas + bottom navigation 4 menu utama (`Tagihan`, `Penghuni`, `Rekap`, `Pengaturan`) dengan tombol >= 48px agar mudah ditekan ibu jari.
  - Layar Desktop: Sidebar kiri `#074337` bergaya `DASHBOARD ADMIN` dengan kapsul menu aktif putih + tabel rapi bergaya `KELOLA TAGIHAN` & `KELOLA PENYEWA`.
- **Kartu Pengingat WhatsApp:** Diadaptasi dari frame `PENGINGAT TAGIHAN PENYEWA` dengan kotak pratinjau pesan bernuansa mint yang bisa diedit sebelum dikirim ke WhatsApp atau disalin.
- **Grafik Rekap 6 Bulan:** Diadaptasi dari grafik batang hijau pada `DASHBOARD ADMIN` & `LAPORAN`.

## 3. Fungsionalitas Fase 1 (Dibangun Sekarang)
1. **Halaman Tagihan (`/`):**
   - Pindah bulan tagihan (`< Bulan Lalu`, `Bulan Ini`, `Bulan Berikutnya >`).
   - Kartu ringkasan fokus: jumlah penghuni yang belum bayar, total rupiah yang belum masuk, progres kamar lunas, dan tombol `Kirim Rekap WA`.
   - Urutan otomatis berdasarkan urgensi: `Terlambat` -> `Cicil` -> `Belum Bayar` -> `Lunas`.
   - Filter (`Semua`, `Belum Bayar`, `Lunas`) + pencarian nama atau nomor kamar.
   - Tombol cepat `Tandai Lunas` (mendukung bayar penuh atau cicilan sebagian, pilih Tunai/Transfer/QRIS, tanggal, dan catatan).
   - Tombol `Ingatkan WA` untuk mengirim pesan sopan yang sudah terisi nama, kamar, bulan, nominal sisa, jatuh tempo, dan info rekening.
   - Modal `Detail & Kwitansi` untuk tagihan lunas (kirim bukti lunas WA, ubah catatan, atau batalkan status lunas).
2. **Halaman Penghuni (`/penghuni`):**
   - Tambah penghuni baru (Nama, Nomor Kamar, No. WA/HP, Harga Sewa/Bulan, Tanggal Jatuh Tempo 1 s.d. 31, Tanggal Mulai Kos, Catatan).
   - Filter penghuni `Aktif`, `Sudah Keluar`, `Semua` + pencarian.
   - Detail penghuni lengkap dengan tombol Telepon, WhatsApp, riwayat bayar 6 bulan terakhir, edit data, tandai keluar/aktifkan lagi, dan hapus permanen.
3. **Halaman Rekap (`/rekap`):**
   - Ringkasan pemasukan bulan terpilih + rincian metode bayar (`Tunai`, `Transfer`, `QRIS`).
   - Grafik batang 6 bulan terakhir (uang masuk vs belum masuk).
   - Daftar **Tunggakan Lintas Bulan** agar tunggakan bulan sebelumnya tidak terlewat.
   - Ekspor laporan CSV siap buka di Excel/Google Sheets + salin/kirim rekap bulanan ke WhatsApp.
4. **Halaman Pengaturan (`/pengaturan`):**
   - Identitas Kos & Info Rekening (dipakai otomatis di template pesan pengingat WA).
   - Aturan Default (tanggal jatuh tempo & nominal sewa default saat menambah penghuni baru).
   - Kenyamanan Tampilan untuk orang tua: pilihan ukuran teks `Standar` / `Besar` + tema `Terang` / `Gelap`.
   - Cadangan & Data: Unduh Backup `.json`, Pulihkan Backup `.json`, Muat/Hapus Data Contoh (Simulasi), dan Reset Data.
5. **Halaman Masuk (`/login`) & Proteksi Sesi Server:**
   - Diadaptasi dari frame Figma `LOGIN` (`703:11659`) dengan kartu bersih di tengah layar dan tanpa opsi registrasi.
   - Autentikasi sisi server (`/api/auth/login`, `/api/auth/logout`, `/api/auth/me`) dan proteksi rute lewat Next.js 16 `src/proxy.ts` menggunakan cookie `HttpOnly` bertanda tangan HMAC untuk dua akun pengelola terdaftar (`fadlirifwan` dan `imasartati`), plus tombol `Keluar` di header HP, sidebar desktop, dan halaman Pengaturan.
6. **Penyimpanan & Keamanan Data:**
   - Berjalan langsung tanpa setup server/database tambahan menggunakan `localStorage` browser (`catatan-kos-data-v1`) dan mendukung export/import JSON.
   - Membawa data awal bawaan (34 penghuni aktif Kos Suluh & Gift Top beserta 37 catatan pemasukan 1 bulan terakhir Nov - Des 2026 dari rekap WhatsApp) yang dimigrasikan otomatis ke `localStorage`, plus tombol `Muat Data Awal Kos (34 Penghuni)` dan `Coba Data Contoh (Simulasi)` bila ingin mencoba alur simulasi.

## 4. Cara Deploy ke Vercel
1. Push folder proyek ini ke GitHub/GitLab/Bitbucket, atau jalankan `npx vercel` dari terminal di dalam folder proyek.
2. Vercel otomatis mendeteksi Next.js (`npm run build`), tidak membutuhkan environment variable tambahan untuk Fase 1.

## 5. Prompting Plan Selanjutnya (Fase 2 & Fase 3)
Jika nanti Ayah dan Ibu ingin memakai aplikasi dari dua HP berbeda dengan data yang langsung sinkron otomatis:

### Prompt Fase 2: Sinkronisasi Cloud (Supabase / Vercel Postgres) + PIN Keluarga
> "Gunakan proyek Next.js Catatan Kos yang sudah ada di folder ini. Tolong tambahkan sinkronisasi database cloud menggunakan Supabase (PostgreSQL) agar data penghuni dan pembayaran kos langsung tersinkronisasi real-time antara HP Ayah, HP Ibu, dan laptop. Buat skema tabel `kos_settings`, `tenants`, dan `payments`, API Route atau Server Actions yang aman, halaman masuk sederhana memakai PIN 6 digit (tanpa registrasi email yang rumit untuk orang tua), serta tombol migrasi data dari `localStorage` (`catatan-kos-data-v1`) ke database cloud dalam 1 kali klik."

### Prompt Fase 3: Multi-Cabang Kos/Ruko & Upload Foto KTP/Bukti Transfer
> "Kembangkan aplikasi Catatan Kos dengan menambahkan dukungan pengelolaan beberapa properti (misalnya Kos Tipe A, Kos Tipe B, dan Ruko) sesuai referensi Figma `UI-UX-TEAM-3`, fitur unggah foto bukti transfer atau foto KTP penghuni ke Vercel Blob / Supabase Storage, serta pengingat otomatis jadwal jatuh tempo via WhatsApp Gateway."
