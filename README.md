# CirengFlow — Sistem Informasi Invoice Tagihan Digital

Workspace untuk usaha Rujak Cireng dengan pemisahan aplikasi **frontend** (`frontend/`) dan **backend** (`backend/`).

## Struktur Folder

- `frontend/` — Aplikasi React + Vite + Tailwind CSS
- `backend/` — REST API Express.js + MySQL (`mysql2/promise`, tanpa ORM)
- `docs/` — Source of Truth produk (`SOT.md`)
- `sot_backend/` — Source of Truth backend (`prd.md`, `API_SPECH.md`, `implementation_plan.md`, `demoData.sql`, `agent.md`)

## Jalankan Frontend

Persyaratan: Node.js 18+ dan npm.

```bash
cd frontend
npm install
npm run dev
```

Buka URL lokal yang ditampilkan Vite (umumnya `http://localhost:5173`).

Build produksi frontend:

```bash
cd frontend
npm run build
npm run preview
```

## Jalankan Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Pastikan MySQL 8+ / MariaDB aktif dan impor `sot_backend/database/demoData.sql` terlebih dahulu. Server default berjalan di `http://localhost:4000` dengan health check `GET /api/v1/health`.

## Fitur prototype

- Dashboard jumlah invoice, belum lunas, lunas, total pembayaran, dan sisa piutang.
- CRUD pelanggan sederhana dan riwayat tagihan per pelanggan.
- Pembuatan tagihan manual dengan nomor otomatis, tanggal, jatuh tempo, jumlah, harga, dan total.
- Pratinjau struk dan ekspor gambar PNG.
- Pencatatan pembayaran sebagian/pelunasan, tanggal, dan metode.
- Status otomatis: belum dibayar, dibayar sebagian, lunas, atau terlambat.
- WhatsApp click-to-chat dengan pesan terisi. Gambar harus dilampirkan manual.
- Riwayat tagihan, pencarian, filter status, laporan periode, dan ekspor CSV.
- Data demo disimpan pada browser melalui localStorage.

## Akun demo

Prototype langsung membuka dashboard demo tanpa autentikasi server. Tombol Keluar hanya mensimulasikan akhir sesi. Integrasi login sesungguhnya perlu backend, hashing password, session/JWT, dan kontrol akses.

## Batasan yang disengaja

Ini adalah frontend-first prototype. Belum ada API, database server, sinkronisasi lintas perangkat, upload bukti pembayaran, integrasi WhatsApp Business Platform/API, maupun status pengiriman WhatsApp yang terverifikasi. `wa.me` hanya membuka percakapan dan tidak dapat mengirim gambar otomatis. Pengiriman gambar otomatis memerlukan backend dan WhatsApp Business Platform/API atau penyedia resmi yang sesuai.

Lihat `docs/SOT.md`, `AGENTS.md`, dan `PROMPT_EXECUTION.md` sebelum pengembangan berikutnya.
