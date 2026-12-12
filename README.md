# CPNS 2026 Informatika — Versi React + Vite + Tailwind + Motion

Versi aplikasi web modern (multi-menu) dari dashboard Formasi CPNS 2026 bidang Informatika (1.095 formasi, 4.531 kursi TI, 19 instansi pusat).

## Menu Aplikasi

1. **Ringkasan** (`#ringkasan`) — Banner statistik BKN, 5 kartu KPI, 4 Peluang Terbaik lintas instansi, status jadwal hari ini, dan pintasan filter tipe SKB.
2. **Jelajah Formasi** (`#formasi`) — Filter cepat tipe SKB (Full CAT vs Campuran), pencarian, filter instansi/provinsi/pendidikan/kategori/favorit, override pelamar aktual, tabel desktop + kartu mobile responsif, serta Import/Export CSV & JSON (dengan Undo).
3. **Instansi & Wilayah** (`#instansi`) — Peta keketatan 19 instansi pusat, Top 10 provinsi, diagram donat komposisi jurusan pesaing, dan matriks SKB 19 instansi.
4. **Jadwal & Tahapan** (`#jadwal`) — Status seleksi langsung per hari ini, 5 kartu fase seleksi, linimasa resmi 26 tahap (Surat Kepala BKN No. 7758/2026), dan ringkasan ambang batas SKD (40%) + SKB (60%).
5. **Bandingkan & Favorit** (`#bandingkan`) — Perbandingan berdampingan hingga 3 formasi lengkap dengan profil SKB, serta daftar formasi favorit.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev      # Server pengembangan lokal (http://127.0.0.1:5173)
npm run build    # Build produksi ke folder dist/
npm run preview  # Pratinjau hasil build produksi (http://127.0.0.1:4173)
```
