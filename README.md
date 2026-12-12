# CPNS 2026 Informatika — Versi React + Vite + Tailwind + Motion

Versi aplikasi web modern (multi-menu) dari dashboard Formasi CPNS 2026 bidang Informatika (1.095 formasi, 4.531 kursi TI, 19 instansi pusat).

## Menu Aplikasi

1. **Ringkasan** (`#ringkasan`) — Banner statistik BKN, 5 kartu KPI, 4 Peluang Terbaik lintas instansi, status jadwal hari ini, dan pintasan filter tipe SKB.
2. **Jelajah Formasi** (`#formasi`) — Filter cepat tipe SKB (Full CAT vs Campuran), pencarian, filter instansi/provinsi/pendidikan/kategori/favorit, override pelamar aktual, tabel desktop + kartu mobile responsif, serta Import/Export CSV & JSON (dengan Undo).
3. **Instansi & Wilayah** (`#instansi`) — Tren pelamar harian BKN (otomatis aktif saat tersedia ≥2 snapshot), peta keketatan 19 instansi pusat lengkap dengan indikator delta harian & tanggal pembaruan instansi, Top 10 provinsi, diagram donat komposisi jurusan pesaing, dan matriks SKB 19 instansi.
4. **Jadwal & Tahapan** (`#jadwal`) — Status seleksi langsung per hari ini, 5 kartu fase seleksi, linimasa resmi 26 tahap (Surat Kepala BKN No. 7758/2026), dan ringkasan ambang batas SKD (40%) + SKB (60%).
5. **Bandingkan & Favorit** (`#bandingkan`) — Perbandingan berdampingan hingga 3 formasi lengkap dengan profil SKB, serta daftar formasi favorit.

## Pembaruan Harian Statistik BKN (`public/bkn-stats.json`)

Statistik pelamar BKN dipisahkan ke file ringan `public/bkn-stats.json` (~5 KB) sebagai *source of truth* utama perhitungan rasio instansi dan estimasi peluang, sehingga pembaruan harian hingga batas pendaftaran **21 Desember 2026** tidak perlu memodifikasi `public/data.json` (3,2 MB).

- Aplikasi memuat `public/data.json` dan `public/bkn-stats.json` secara paralel dengan *fallback* aman ke `data.json`.
- Setiap instansi menyimpan `updatedAt` sendiri; instansi yang belum muncul di rilis BKN hari terbaru tetap mempertahankan angka dan badge tanggal sebelumnya (mis. `per 11 Des`).
- Array `history` menyimpan snapshot harian untuk mengaktifkan grafik **Tren Pelamar Harian**, **Top Lonjakan Harian**, dan indikator `+N` begitu tersedia minimal 2 snapshot.

### Validasi & Penerapan Patch Harian

```bash
# Validasi kelengkapan 19 instansi, angka, dan konsistensi history
python update_bkn_stats.py --validate

# Terapkan patch harian secara idempoten (mempertahankan updatedAt instansi lain)
python update_bkn_stats.py --apply patch_2026_12_12.json
```

## Menjalankan Secara Lokal

```bash
npm install
npm run dev      # Server pengembangan lokal (http://127.0.0.1:5173)
npm run build    # Build produksi ke folder dist/
npm run preview  # Pratinjau hasil build produksi (http://127.0.0.1:4173)
```
