# Execution Prompt — Backend Phase 1: Project Foundation & Database Setup

Anda bertindak sebagai senior backend engineer pada proyek **CirengFlow** (Express.js + MySQL `mysql2/promise` — **tanpa ORM**).

---

## 1. Dokumen Wajib Baca (Before Coding)

Baca dan pahami seluruh dokumen Source of Truth berikut sebelum membuat atau mengubah file apa pun:
1. `docs/SOT.md` (Aturan bisnis dan ruang lingkup produk CirengFlow)
2. `sot_backend/agent.md` (Kontrak kerja & larangan keras backend)
3. `sot_backend/docs/prd.md` (Product Requirements Document backend)
4. `sot_backend/docs/implementation_plan.md` (Arsitektur modular & phase gate)
5. `sot_backend/docs/API_SPECH.md` (Kontrak response envelope, HTTP status, dan endpoint `/api/v1/health`)
6. `sot_backend/database/demoData.sql` (Skema MySQL 8+ dan seed data)

---

## 2. Tujuan Phase 1

Membangun fondasi proyek backend di folder `backend/` (terpisah dari frontend root `src/` dan `package.json`) yang mencakup konfigurasi environment, connection pool `mysql2/promise`, middleware dasar, utilitas response/error envelope standar, dan endpoint `GET /api/v1/health`.

> **PENTING:** Pada Phase 1 ini, **JANGAN** mengimplementasikan endpoint Auth/Dashboard/Customers/Invoices/Payments/Reports (itu milik Phase 2–5). Fokus hanya pada **Phase 1 — Project Foundation & Database Setup**.

---

## 3. Langkah Eksekusi Phase 1

### Langkah 1 — Inspect Workspace & Verifikasi Prasyarat
- Periksa struktur root `d:\rujak-cireng-invoice` untuk memastikan folder `backend/` tidak menimpa file frontend (`src/`, `package.json`, `index.html`, `vite.config.js`).
- Periksa ketersediaan Node.js, npm, dan MySQL 8+ di environment lokal.

### Langkah 2 — Inisialisasi `backend/package.json` & Konfigurasi Environment
- Buat folder `backend/` dan inisialisasi `backend/package.json` dengan `"type": "module"` (atau CommonJS yang konsisten — dokumentasikan pilihan secara eksplisit) serta scripts `"start"` dan `"dev"`.
- Install dependency resmi tanpa ORM:
  - `express`
  - `mysql2`
  - `dotenv`
  - `cors`
  - `helmet`
- Buat `backend/.env.example` berisi template variabel:
  - `NODE_ENV=development`
  - `PORT=4000`
  - `CORS_ORIGIN=http://localhost:5173`
  - `DB_HOST=127.0.0.1`
  - `DB_PORT=3306`
  - `DB_USER=root`
  - `DB_PASSWORD=`
  - `DB_NAME=cirengflow_db`
  - `JWT_SECRET=ganti_dengan_secret_panjang_lokal`
  - `JWT_EXPIRES_IN=24h`
- Buat `backend/.gitignore` (`node_modules/`, `.env`).

### Langkah 3 — Setup Struktur Folder Modular
Buat struktur folder sesuai `sot_backend/docs/implementation_plan.md`:
- `backend/src/config/env.js`
- `backend/src/config/database.js`
- `backend/src/utils/AppError.js`
- `backend/src/utils/response.js`
- `backend/src/middleware/notFound.middleware.js`
- `backend/src/middleware/error.middleware.js`
- `backend/src/repositories/health.repository.js`
- `backend/src/services/health.service.js`
- `backend/src/controllers/health.controller.js`
- `backend/src/routes/health.routes.js`
- `backend/src/routes/index.js`
- `backend/src/app.js`
- `backend/src/server.js`

### Langkah 4 — Konfigurasi `mysql2/promise` Pool (`config/database.js`)
- Gunakan `mysql.createPool(...)` dari `mysql2/promise` dengan opsi:
  - `waitForConnections: true`
  - `connectionLimit: 10`
  - `queueLimit: 0`
  - `dateStrings: true` *(agar tipe `DATE` tetap `'YYYY-MM-DD'` tanpa pergeseran timezone JS)*
  - `bigNumberStrings: false` *(agar nilai IDR integer kembali sebagai number JS)*
- Sediakan helper `pingDatabase()` menggunakan `pool.execute('SELECT 1 AS ok')` dan helper `closePool()` untuk graceful shutdown.

### Langkah 5 — Middleware Dasar & Response Envelope
- `utils/response.js`: helper `sendSuccess(res, statusCode, message, data = null, meta = null)` yang menghasilkan `{ success: true, message, data, meta }`.
- `utils/AppError.js`: custom error class dengan `statusCode`, `code`, dan `errors` opsional.
- `middleware/notFound.middleware.js`: meneruskan `AppError` 404 untuk route tidak dikenal.
- `middleware/error.middleware.js`: mengembalikan `{ success: false, message, data: null, meta: { code, errors? } }` sesuai `API_SPECH.md` tanpa membocorkan stack trace di produksi.
- `src/app.js`: pasang `helmet()`, `cors({ origin: env.corsOrigin })`, `express.json({ limit: '1mb' })`, mount `/api/v1`, diikuti `notFoundMiddleware` dan `errorMiddleware`.

### Langkah 6 — Endpoint `GET /api/v1/health`
- `health.repository.js`: eksekusi `SELECT 1 AS db_ok` melalui `pool.execute(...)`.
- `health.service.js`: kembalikan status koneksi DB, `uptimeSeconds`, dan `timestamp` ISO; jika DB gagal, lempar error `503` dengan `code: 'DB_UNAVAILABLE'` dan payload `data: { status: 'error', database: 'disconnected' }`.
- `health.controller.js` & `health.routes.js`: daftarkan `GET /api/v1/health` sesuai kontrak `sot_backend/docs/API_SPECH.md`.

### Langkah 7 — Import & Verifikasi `demoData.sql`
- Jalankan `sot_backend/database/demoData.sql` ke instance MySQL 8+ lokal (bila kredensial DB lokal tersedia) dan verifikasi 5 tabel (`users`, `app_configs`, `customers`, `invoices`, `payments`) beserta jumlah row seed (`1 user`, `7 configs`, `4 customers`, `5 invoices`, `3 payments`).
- Jika MySQL lokal belum berjalan atau memerlukan kredensial pengguna, laporkan dengan jujur tanpa memalsukan hasil koneksi.

---

## 4. Checklist Verifikasi Phase 1

Sebelum melaporkan penyelesaian Phase 1, pastikan seluruh item berikut lolos:
- [ ] `backend/package.json` tidak mengandung ORM atau query builder apa pun.
- [ ] Seluruh query SQL menggunakan parameterized query (`?`) via `mysql2/promise`.
- [ ] `backend/src/server.js` berjalan bersih tanpa syntax/runtime error.
- [ ] `GET /api/v1/health` mengembalikan HTTP `200` dengan envelope `{ success: true, message, data: { status: "ok", database: "connected", ... }, meta: null }` (atau verifikasi `503` jika DB sengaja dimatikan).
- [ ] Request ke route tidak dikenal (mis. `GET /api/v1/unknown`) mengembalikan HTTP `404` dengan error envelope `{ success: false, message, data: null, meta: { code: "NOT_FOUND" } }`.
- [ ] File frontend root (`src/`, `package.json`, `docs/SOT.md`) tidak berubah.

---

## 5. Stop Condition (Mandatory Phase Gate)

Setelah seluruh langkah dan checklist Phase 1 selesai dijalankan:
1. **BERHENTI** dan jangan melanjutkan ke Phase 2 (`auth`, `configs`, `dashboard`).
2. Laporkan ringkasan file yang dibuat, isi verifikasi `npm start` & hasil `GET /api/v1/health` serta `404` test secara apa adanya.
3. Minta persetujuan eksplisit dari pengguna sebelum memulai **Phase 2 — Authentication, Workspace Config & Dashboard**.
