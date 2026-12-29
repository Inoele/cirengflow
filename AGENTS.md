# AGENTS.md — CirengFlow

Dokumen ini adalah kontrak kerja awal untuk seluruh AI agent dan developer yang mengubah repository.

## 1. Prioritas sumber kebenaran
1. `docs/SOT.md` adalah sumber kebenaran produk dan aturan bisnis.
2. `AGENTS.md` adalah kontrak cara kerja.
3. `PROMPT_EXECUTION.md` adalah prompt awal untuk memulai eksekusi.
4. Jika instruksi lain bertentangan dengan SOT, ikuti SOT dan minta klarifikasi sebelum mengubah ruang lingkup.

## 2. Ruang lingkup saat ini
- Frontend React + Vite + Tailwind CSS.
- Data dummy dan localStorage.
- Fokus pada invoice tagihan digital usaha Rujak Cireng.
- Jangan menambahkan katalog produk, PDF, payment gateway, backend, atau integrasi WhatsApp otomatis tanpa persetujuan eksplisit.

## 3. Aturan implementasi
- Gunakan JavaScript/JSX sesuai baseline repository.
- Gunakan functional components dan React hooks.
- Gunakan Tailwind utility classes; hindari menambahkan UI framework besar.
- Gunakan `lucide-react` untuk ikon.
- Pertahankan Bahasa Indonesia untuk label UI.
- Gunakan format Rupiah `id-ID` dan tanggal yang mudah dibaca.
- Jangan menaruh kredensial, token, atau data pelanggan sungguhan di repository.
- Jangan mengklaim frontend-only sebagai sistem produksi yang aman.
- Hindari dependency baru jika browser API atau dependency yang sudah ada mencukupi.
- Pastikan layout responsif, label form jelas, tombol memiliki aksi, dan state kosong/error memiliki pesan.

## 4. Aturan data dan bisnis
- Ikuti model data dan aturan status pada `docs/SOT.md`.
- Jangan menghitung sisa tagihan secara terpisah dari `total - paid`.
- Pembayaran tidak boleh melebihi sisa.
- Status invoice dihitung dari nilai pembayaran dan tanggal jatuh tempo.
- Data demo/localStorage bukan database terpusat.
- Jangan menghapus riwayat pembayaran saat memperbarui tampilan invoice.

## 5. Aturan WhatsApp dan struk
- Ekspor struk baseline adalah PNG.
- `wa.me` hanya digunakan untuk membuka chat dengan teks terisi.
- Jangan mengklaim gambar sudah terkirim otomatis; user harus melampirkan file PNG secara manual.
- Pengiriman otomatis, media upload, dan status delivery memerlukan integrasi backend dan WhatsApp Business API/provider resmi.
- Jangan menambahkan PDF karena tidak termasuk kebutuhan.

## 6. Protokol perubahan
Sebelum coding:
1. Baca SOT dan file yang terdampak.
2. Ringkas tujuan perubahan dan kriteria penerimaan.
3. Identifikasi risiko migrasi data localStorage atau perubahan aturan bisnis.

Saat coding:
1. Buat perubahan sekecil mungkin.
2. Pertahankan pola komponen yang sudah ada.
3. Jangan mengganti nama field data tanpa migrasi yang eksplisit.
4. Jangan menambahkan fitur di luar permintaan.
5. Jangan memasukkan data personal/rahasia ke dummy data.

Setelah coding:
1. Jalankan `npm run build`.
2. Uji alur yang terdampak secara manual atau dengan test bila tersedia.
3. Laporkan file yang berubah, hasil build, skenario uji, dan keterbatasan.
4. Jika build tidak dapat dijalankan, nyatakan secara jujur dan jangan mengklaim lulus.

## 7. Acceptance checklist
- [ ] Sesuai SOT.
- [ ] Tidak ada scope creep.
- [ ] Desktop dan mobile tetap usable.
- [ ] Tidak ada tombol utama yang inert.
- [ ] Aturan pembayaran/status benar.
- [ ] Tidak ada klaim integrasi eksternal yang belum nyata.
- [ ] Build berhasil.
- [ ] Dokumentasi diperbarui bila kontrak atau perilaku berubah.
