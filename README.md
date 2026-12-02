# Catatan Kos

Aplikasi web **mobile-first** berbasis Next.js (App Router, TypeScript, Tailwind CSS) untuk mendata penghuni kos dan memantau siapa saja yang belum membayar sewa bulanan.

## Fitur Utama
- **Tagihan Bulanan (`/`):** Ringkasan berapa orang yang belum bayar, urutan otomatis berdasarkan urgensi (`Terlambat`, `Cicil Sebagian`, `Belum Bayar`, `Lunas`), pencarian nama/kamar, pencatatan bayar penuh atau cicilan, serta pengingat WhatsApp siap kirim.
- **Data Penghuni (`/penghuni`):** Tambah, ubah, tandai keluar/aktif kembali, dan lihat riwayat pembayaran 6 bulan terakhir tiap penghuni.
- **Rekap Keuangan (`/rekap`):** Grafik pemasukan 6 bulan terakhir, daftar tunggakan lintas bulan, unduh laporan CSV, dan kirim rekap bulanan ke WhatsApp.
- **Pengaturan (`/pengaturan`):** Ubah nama kos & info rekening (untuk template pesan WA), pilih ukuran tulisan (`Standar` / `Lebih Besar`), tema (`Terang` / `Gelap`), serta unduh/pulihkan cadangan `.json`.

## Menjalankan Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.

## Deploy ke Vercel
1. Unggah folder proyek ini ke repositori GitHub, lalu impor ke Vercel (`vercel.com/new`), atau jalankan `npx vercel` langsung dari folder ini.
2. Vercel otomatis menjalankan `npm run build` tanpa konfigurasi tambahan.

Lihat [DESIGN.md](./DESIGN.md) untuk sistem desain yang diadaptasi dari Figma `UI-UX-TEAM-3` dan [PLAN.md](./PLAN.md) untuk rencana pengembangan lanjutan (seperti sinkronisasi cloud antar-HP dengan Supabase).
