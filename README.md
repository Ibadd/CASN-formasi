# Dashboard Formasi CPNS 2026 Informatika

Dashboard statis (HTML + CSS + JavaScript, tanpa server) untuk membaca peta persaingan formasi **CPNS 2026 bidang Informatika**: 1.095 formasi, 4.531 kursi TI, 19 instansi pusat.

Pertanyaan utama yang dijawab: **"di mana peluang masuk paling besar?"**

## Fitur utama

- **Peluang Terbaik (Quick Picks):** 3 sampai 4 formasi dengan peluang tertinggi sesuai filter aktif, klik untuk melihat detail.
- **Peta Keketatan 19 Instansi:** grafik batang horizontal berisi pelamar BKN, total kursi, dan rasio `1:X` berwarna. Bisa diurutkan: Terlonggar, Terketat, Kuota TI terbanyak, Pelamar terbanyak. Klik instansi untuk memfilter tabel.
- **Distribusi wilayah dan komposisi jurusan:** Top 10 provinsi serta donut Khusus TI / Semi-Lintas / Lintas Umum.
- **Tabel formasi** dengan batang peluang, badge rasio, badge kategori jurusan, favorit, perbandingan hingga 3 formasi, pencarian, dan filter. Responsif di desktop dan mobile.
- **Switch basis rasio:** `Total Pelamar BKN` (default, lebih konservatif) atau `Sudah Submit BKN`.
- **Override pelamar aktual per formasi** (disimpan di `localStorage`), dengan Import/Export CSV dan JSON.
- Ikon memakai SVG inline dan seluruh file berupa UTF-8 tanpa BOM, sehingga tampilan aman di semua browser dan OS.

Warna peluang: **hijau** = longgar (rasio sampai 1:10), **kuning** = sedang (1:10 sampai 1:25), **merah** = ketat (lebih dari 1:25).

## Sumber data

| Data | Sumber |
|---|---|
| Formasi, kursi, jurusan, gaji, lokasi | SSCASN BKN (snapshot 9 Desember 2026) via API publik `https://api-rekrutmen.bkn.go.id/portal/api/spf/01a1f6d0-b9de-7098-8ffc-ea929f5ad285` dan berkas Excel formasi Informatika |
| Total kursi per instansi (semua jurusan) | Dihitung dari API SSCASN yang sama |
| Pelamar dan submit per instansi | Statistik resmi BKN per **11 Desember 2026, 12.30 WIB**: 1.170.816 pelamar / 539.239 submit; pendaftaran sampai 21 Desember 2026 (`bkn_pelamar_2026_12_11.json`) |

Angka BKN adalah statistik **tingkat instansi** (semua jurusan), bukan per formasi jabatan.

## Cara pakai lokal

Buka `index.html` langsung di browser (jalan lewat `file://`), atau jalankan server statis:

```bash
python -m http.server 8000
# lalu buka http://localhost:8000
```

## Membangun ulang data

Butuh Python 3 dan `openpyxl`.

```bash
pip install openpyxl
python build_data.py                      # ambil API SSCASN langsung
python build_data.py --api-json api.json  # atau pakai respons API yang disimpan manual
python build_data.py --xlsx path/ke/Formasi.xlsx
```

Skrip membaca Excel formasi, menarik API SSCASN satu kali, menghitung `totalKebutuhanInstansi`, menggabungkan statistik BKN, lalu menulis `data.js` dan `data.json` (termasuk `instansiStats`). Di akhir ada validasi: 1.095 formasi, 4.531 kebutuhan, 19 instansi, 19 instansi cocok dengan data BKN.

## Deploy ke GitHub Pages

1. Push seluruh isi folder ini ke repositori GitHub.
2. Buka **Settings > Pages**, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Tunggu satu sampai dua menit, situs tersedia di `https://<username>.github.io/<repo>/`.

Semua path memakai relatif (`./style.css`, `./data.js`, `./app.js`) sehingga langsung jalan.

## Catatan metodologi (jujur)

1. **Rasio resmi instansi** = `pelamar BKN / total kursi instansi` (atau `submit BKN / total kursi`). Ini angka nyata, tetapi mencakup semua jurusan di instansi tersebut.
2. **Estimasi per formasi** = rasio instansi dikalibrasi faktor objektif: kuota, jumlah jurusan pesaing, gaji maksimum, dan lokasi (Jawa lebih ramai). Rasio minimum 1:1. Ini **estimasi indikatif**, bukan angka resmi per formasi.
3. Pelamar bisa mendaftar satu formasi saja, tetapi sebagian akan gugur administrasi atau tidak menyelesaikan submit; angka tetap bergerak sampai pendaftaran ditutup.
4. Jika Anda tahu jumlah pelamar aktual sebuah formasi, isi pada kolom **Pelamar aktual**; hasilnya ditandai `Aktual` dan menggantikan estimasi.
5. Selalu verifikasi syarat dan jadwal di portal resmi SSCASN dan situs instansi.

## Struktur berkas

```
index.html                    halaman utama
style.css                     tampilan
app.js                        logika dashboard
data.js / data.json           data hasil build
build_data.py                 pembuat data
bkn_pelamar_2026_12_11.json   statistik pelamar resmi BKN per instansi
```
