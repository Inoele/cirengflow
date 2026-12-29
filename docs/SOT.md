# SOT — CirengFlow
## Source of Truth / Product Specification

**Produk:** Sistem Informasi Invoice Tagihan Digital untuk Usaha Rujak Cireng  
**Jenis:** Aplikasi web, frontend-first prototype  
**Stack frontend:** React, Vite, Tailwind CSS, Lucide React  
**Bahasa UI:** Bahasa Indonesia  
**Zona waktu tampilan:** mengikuti browser pengguna  
**Status dokumen:** Baseline kebutuhan versi 1.0

## 1. Tujuan produk
Membantu admin/pemilik usaha membuat invoice digital, mencatat pembayaran parsial maupun lunas, memantau piutang, menghasilkan struk gambar, dan menyiapkan komunikasi tagihan melalui WhatsApp.

## 2. Pengguna dan hak akses
- **Admin/Pemilik:** satu-satunya peran yang mengelola data pelanggan, tagihan, pembayaran, dan laporan.
- **Pelanggan:** pada baseline frontend ini tidak memiliki akun/portal. Pelanggan menerima gambar struk dan pesan WhatsApp dari admin.
- Login yang terlihat pada kebutuhan adalah target integrasi backend. Prototype sekarang menggunakan sesi demo lokal, bukan autentikasi aman.

## 3. Navigasi utama
1. Dashboard
2. Pelanggan
3. Tagihan
4. Pembayaran
5. Laporan

Navigasi sekunder: Riwayat tagihan pelanggan, modal pembuatan/edit pelanggan, modal invoice, modal pembayaran, dan pratinjau struk.

## 4. Kebutuhan fungsional

| ID | Fitur | Kriteria penerimaan |
|---|---|---|
| FR-01 | Dashboard | Menampilkan jumlah invoice, jumlah belum lunas, jumlah lunas, total nilai tagihan, pembayaran diterima, dan sisa piutang. |
| FR-02 | Data pelanggan | Admin dapat menambah dan mengubah nama, nomor WhatsApp, dan alamat opsional. |
| FR-03 | Riwayat pelanggan | Admin dapat membuka daftar invoice milik pelanggan terpilih. |
| FR-04 | Pembuatan invoice | Admin dapat memilih pelanggan atau mengisi pelanggan manual, keterangan, jumlah, harga, tanggal, dan jatuh tempo. |
| FR-05 | Nomor invoice | Sistem membuat nomor invoice unik berdasarkan tanggal dan urutan data lokal. |
| FR-06 | Kalkulasi | Total dihitung otomatis sebagai jumlah × harga satuan. |
| FR-07 | Struk gambar | Sistem menampilkan pratinjau struk berisi identitas usaha, nomor invoice, pelanggan, rincian, nilai, tanggal, jatuh tempo, dan status. |
| FR-08 | Ekspor gambar | Admin dapat mengunduh struk sebagai PNG. JPG belum menjadi baseline. |
| FR-09 | Pembayaran | Admin dapat mencatat nominal, tanggal, dan metode pembayaran. |
| FR-10 | Pembayaran parsial | Pembayaran dapat lebih kecil dari sisa tagihan; sisa dihitung otomatis. |
| FR-11 | Status invoice | Status dihitung dari nilai dibayar dan jatuh tempo: Belum dibayar, Dibayar sebagian, Lunas, atau Terlambat. |
| FR-12 | Riwayat pembayaran | Sistem menampilkan catatan pembayaran pada halaman Pembayaran. |
| FR-13 | WhatsApp | Sistem membuka `wa.me` dengan teks tagihan yang sudah diisi. Admin melampirkan PNG secara manual. |
| FR-14 | Riwayat tagihan | Admin dapat mencari nomor invoice/nama pelanggan dan memfilter status. |
| FR-15 | Laporan | Sistem menyajikan total tagihan, pembayaran diterima, sisa piutang, dan invoice terlambat; periode dapat dipilih. |
| FR-16 | Ekspor laporan | Admin dapat mengunduh laporan CSV. |
| FR-17 | Sesi demo | Tombol keluar mengakhiri tampilan demo dan dapat masuk kembali. Ini bukan pengganti autentikasi produksi. |

## 5. Aturan bisnis
- Nilai pembayaran tidak boleh melebihi sisa tagihan.
- Total invoice = kuantitas × harga satuan untuk satu baris rincian pada baseline ini.
- `paid` adalah jumlah akumulasi pembayaran yang berhasil dicatat.
- Sisa = `total - paid`, tidak boleh negatif.
- Jika `paid >= total`, status adalah **Lunas**.
- Jika `0 < paid < total`, status adalah **Dibayar sebagian**.
- Jika `paid = 0` dan jatuh tempo sebelum tanggal hari ini, status adalah **Terlambat**.
- Selain kondisi tersebut, status adalah **Belum dibayar**.
- Invoice dan pembayaran yang sudah tersimpan tidak boleh dihapus melalui UI baseline.
- Nomor WhatsApp disimpan dalam format internasional tanpa tanda `+` (contoh Indonesia: `62812...`).

## 6. Model data konseptual

### Customer
- id: integer
- name: string
- phone: string
- address: string, optional

### Invoice
- id: string (nomor invoice)
- customerId: integer atau null
- customer: string
- phone: string
- note: string
- qty: number
- price: number
- total: number
- paid: number
- date: YYYY-MM-DD
- due: YYYY-MM-DD
- payments: Payment[]
- status: derived, bukan sumber kebenaran

### Payment
- amount: number
- date: YYYY-MM-DD
- method: Transfer bank | QRIS | Tunai | E-wallet | Lainnya

## 7. Kebutuhan nonfungsional
- Responsive pada desktop, tablet, dan mobile.
- Bahasa antarmuka Indonesia.
- Kontras teks dan status memadai serta tidak hanya mengandalkan warna.
- Form memiliki label dan validasi HTML dasar.
- Komponen dan state terstruktur agar dapat dikembangkan.
- Tidak mengklaim keamanan produksi sebelum backend dan autentikasi tersedia.
- Penyimpanan prototype memakai localStorage dan hanya berlaku pada browser/perangkat yang sama.

## 8. Design system
- Arah visual: modern, ringan, SaaS, sedikit futuristik, ramah usaha mikro.
- Primary forest: `#285D43`.
- Background: `#F5F8F4`.
- Surface: `#FFFFFF`.
- Pastel green: `#E5F2E7`.
- Secondary text: `#84958A`.
- Radius kartu: 20–24px; kontrol: 12px.
- Tipografi: system sans-serif, hierarki jelas.
- Ikon: Lucide React.
- Layout: sidebar desktop, drawer mobile, topbar sticky, kartu metrik, tabel dan modal.

## 9. Batasan integrasi
- Tidak ada backend/API/database server pada tahap frontend.
- Data demo disimpan di localStorage.
- WhatsApp `wa.me` hanya membuka chat dengan teks. Browser web tidak dapat mengirim gambar secara otomatis melalui link tersebut.
- Pengiriman gambar otomatis dan status delivered/failed membutuhkan backend, WhatsApp Business Platform/API atau provider resmi, template/persetujuan yang sesuai, dan webhook status.
- Login produksi membutuhkan API autentikasi, password hashing, token/session, dan authorization.
- Tidak ada payment gateway; pembayaran dicatat admin setelah menerima konfirmasi di luar sistem.
- Tidak ada katalog produk; rincian tagihan diinput manual sesuai ruang lingkup.

## 10. Di luar ruang lingkup versi ini
- PDF invoice.
- Katalog produk dan manajemen stok.
- Payment gateway dan rekonsiliasi bank.
- Pengiriman WhatsApp otomatis beserta lampiran media.
- Multi-role, multi-cabang, dan multi-tenant.
- Portal/login pelanggan.
- Backend dan database produksi.

## 11. Definition of Done
- `npm install` berhasil.
- `npm run dev` menjalankan aplikasi.
- `npm run build` selesai tanpa error.
- Navigasi utama dan modal utama dapat digunakan.
- Data contoh tampil dan perubahan bertahan setelah refresh pada browser yang sama.
- Perhitungan total, pembayaran parsial, sisa, dan status sesuai aturan bisnis.
- PNG struk dapat diunduh.
- Keterbatasan WhatsApp dan autentikasi dijelaskan secara eksplisit.
