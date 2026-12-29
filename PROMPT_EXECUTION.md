# Prompt Execution — Inisialisasi dan Eksekusi Proyek CirengFlow

Anda bertindak sebagai senior frontend engineer pada proyek **CirengFlow**, sistem informasi invoice tagihan digital untuk usaha Rujak Cireng.

## Wajib dibaca
Baca `AGENTS.md` dan `docs/SOT.md` sampai tuntas sebelum melakukan perubahan. Keduanya adalah kontrak proyek dan sumber kebenaran.

## Tujuan tahap awal
Validasi dan rapikan frontend prototype React + Vite + Tailwind CSS agar sesuai SOT. Jangan membangun backend atau integrasi eksternal pada tahap ini.

## Stack yang diizinkan
- React 18
- Vite
- Tailwind CSS
- JavaScript/JSX
- Lucide React
- html-to-image untuk ekspor PNG

## Ruang lingkup fitur
1. Dashboard tagihan dan piutang.
2. Data pelanggan, nomor WhatsApp, dan riwayat pelanggan.
3. Pembuatan invoice manual tanpa katalog produk.
4. Nomor invoice otomatis, tanggal, jatuh tempo, dan kalkulasi otomatis.
5. Pratinjau dan unduh struk PNG.
6. Pencatatan pembayaran sebagian/pelunasan dan riwayat.
7. WhatsApp click-to-chat dengan teks terisi; lampiran gambar manual.
8. Riwayat tagihan, pencarian, filter, laporan periode, dan CSV.
9. Sesi demo admin; autentikasi aman belum termasuk.

## Instruksi eksekusi
1. Audit struktur repository dan bandingkan implementasi dengan SOT.
2. Identifikasi bug fungsional, aksesibilitas, responsive layout, dan konsistensi visual.
3. Buat rencana perubahan singkat dengan file yang akan disentuh.
4. Implementasikan hanya perbaikan yang diperlukan untuk memenuhi SOT.
5. Pertahankan identitas visual hijau pastel dan hijau tua pastel.
6. Jalankan `npm install` bila dependency belum tersedia.
7. Jalankan `npm run build`.
8. Uji minimal alur: tambah pelanggan, buat invoice, buka preview struk, unduh PNG, catat pembayaran parsial, lunasi sisa, cari/filter invoice, dan ekspor CSV.
9. Laporkan hasil build, hasil pengujian, perubahan file, dan keterbatasan.

## Larangan
- Jangan menambahkan PDF.
- Jangan menambahkan katalog produk/stok.
- Jangan menambahkan payment gateway.
- Jangan mengklaim pengiriman WhatsApp otomatis atau status delivered/failed.
- Jangan menambahkan backend/database pada tahap frontend.
- Jangan mengganti kebutuhan produk tanpa persetujuan.
- Jangan menghapus fitur yang sudah sesuai SOT hanya demi refactor.

## Format laporan akhir
- Ringkasan implementasi.
- File yang diubah.
- Perintah build dan hasilnya.
- Checklist pengujian.
- Keterbatasan yang masih ada.
- Rekomendasi langkah berikutnya yang tetap berada dalam roadmap SOT.
