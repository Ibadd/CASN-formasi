export type ConfidenceLevel = 'tinggi' | 'sedang' | 'rendah';

export interface ReferensiAngka {
  nilai: number;
  sumber: string;
  tanggal: string;
  catatan?: string;
}

export interface TukinInstansiRef {
  /** Nama instansi persis seperti di data.json / instansiStats */
  instansi: string;
  /** Nominal tukin 100% (PNS) per kelas jabatan; null bila belum terverifikasi */
  kelas: Partial<Record<number, number | null>>;
  dasarHukum: string;
  tanggalAturan: string;
  keyakinan: ConfidenceLevel;
  catatan?: string;
}

export interface JabatanKelasRule {
  /** Pencocokan eksak (case-insensitive) atau substring */
  match: string;
  mode: 'exact' | 'includes';
  kelasJabatan: number;
  kategoriJabatan: 'Fungsional Ahli Pertama' | 'Pelaksana S-1';
  sumber: string;
  tanggal: string;
  catatan?: string;
}

export const GAJI_POKOK_III_A_MKG_0: ReferensiAngka = {
  nilai: 2_785_700,
  sumber: 'PP Nomor 5 Tahun 2024 tentang Perubahan Kesembilan Belas atas PP Nomor 7 Tahun 1977 (Golongan III/a, MKG 0 tahun)',
  tanggal: '2024-01-26',
  catatan: 'Berlaku 2024–2026; CPNS menerima 80% = Rp2.228.560/bulan.',
};

export const TUNJANGAN_KELUARGA_REF = {
  pasanganPersen: {
    nilai: 0.1,
    sumber: 'PP Nomor 7 Tahun 1977 jo. PP Nomor 51 Tahun 1992 (Tunjangan Suami/Istri 10% dari gaji pokok)',
    tanggal: '1992-08-19',
  } satisfies ReferensiAngka,
  anakPersenPerAnak: {
    nilai: 0.02,
    sumber: 'PP Nomor 7 Tahun 1977 jo. PP Nomor 51 Tahun 1992 (Tunjangan Anak 2% dari gaji pokok, maks. 2 anak)',
    tanggal: '1992-08-19',
  } satisfies ReferensiAngka,
  maksAnak: 2,
};

export const TUNJANGAN_PANGAN_PER_JIWA: ReferensiAngka = {
  nilai: 72_420,
  sumber: 'Perdirjen Perbendaharaan Kemenkeu Nomor PER-3/PB/2015 (10 kg beras x Rp7.242/kg per jiwa, maks. 4 jiwa)',
  tanggal: '2015-01-20',
  catatan: 'Masih berlaku hingga 2026 (belum ada penyesuaian tarif baru).',
};

export const UANG_MAKAN_GOL_III_PER_HARI: ReferensiAngka = {
  nilai: 37_000,
  sumber: 'PMK Nomor 32 Tahun 2025 tentang Standar Biaya Masukan (SBM) Tahun Anggaran 2026 (Golongan III)',
  tanggal: '2025-05-14',
  catatan: 'Dibayarkan sesuai hari kehadiran efektif (default 22 hari kerja/bulan).',
};

export const POTONGAN_REF = {
  iuranPensiun: {
    nilai: 0.0475,
    sumber: 'PP Nomor 25 Tahun 1981 & Keppres Nomor 56 Tahun 1974 (IWP Pensiun 4,75% dari gaji pokok + tunjangan keluarga)',
    tanggal: '1981-07-30',
  } satisfies ReferensiAngka,
  tht: {
    nilai: 0.0325,
    sumber: 'PP Nomor 25 Tahun 1981 & Keppres Nomor 56 Tahun 1974 (IWP THT 3,25% dari gaji pokok + tunjangan keluarga)',
    tanggal: '1981-07-30',
  } satisfies ReferensiAngka,
  bpjsKesehatan: {
    nilai: 0.01,
    sumber: 'Perpres Nomor 75 Tahun 2019 jo. Perpres Nomor 64 Tahun 2020 (Iuran pekerja 1% dari total 5%, batas atas penghasilan Rp12.000.000/bulan)',
    tanggal: '2020-05-05',
  } satisfies ReferensiAngka,
  bpjsPlafonBulanan: 12_000_000,
};

export const PERSEN_CPNS = 0.8;

/**
 * Pemetaan jabatan ke kelas jabatan.
 * Urutan penting: aturan exact/spesifik diperiksa sebelum pola umum 'ahli pertama'.
 */
export const JABATAN_KELAS_RULES: JabatanKelasRule[] = [
  {
    match: 'penelaah teknis kebijakan',
    mode: 'exact',
    kelasJabatan: 7,
    kategoriJabatan: 'Pelaksana S-1',
    sumber: 'KepmenPANRB Nomor 11 Tahun 2024 tentang Jabatan Pelaksana ASN di Lingkungan Instansi Pemerintah',
    tanggal: '2024-01-12',
    catatan: 'Jabatan pelaksana S-1 umumnya berada di kelas jabatan 7 (dapat berbeda sesuai Permen kelas jabatan tiap instansi).',
  },
  {
    match: 'penata kelola sistem dan teknologi informasi',
    mode: 'exact',
    kelasJabatan: 7,
    kategoriJabatan: 'Pelaksana S-1',
    sumber: 'KepmenPANRB Nomor 11 Tahun 2024 (konversi Analis Data/Sistem Informasi ke kelas jabatan 7)',
    tanggal: '2024-01-12',
    catatan: 'Jabatan pelaksana S-1 umumnya berada di kelas jabatan 7 (dapat berbeda sesuai Permen kelas jabatan tiap instansi).',
  },
  {
    match: 'penelaah teknis intelijen',
    mode: 'exact',
    kelasJabatan: 7,
    kategoriJabatan: 'Pelaksana S-1',
    sumber: 'Estimasi rumpun jabatan pelaksana S-1 (KepmenPANRB Nomor 11 Tahun 2024)',
    tanggal: '2024-01-12',
    catatan: 'Estimasi kelas jabatan 7 untuk pelaksana S-1; verifikasi lanjut merujuk peraturan internal BIN.',
  },
  {
    match: 'penata kelola kelautan dan perikanan',
    mode: 'exact',
    kelasJabatan: 7,
    kategoriJabatan: 'Pelaksana S-1',
    sumber: 'Estimasi rumpun jabatan pelaksana S-1 (KepmenPANRB Nomor 11 Tahun 2024)',
    tanggal: '2024-01-12',
    catatan: 'Estimasi kelas jabatan 7 untuk pelaksana S-1; verifikasi lanjut merujuk Permen KKP kelas jabatan.',
  },
  {
    match: 'pengembang buku elektronik',
    mode: 'exact',
    kelasJabatan: 7,
    kategoriJabatan: 'Pelaksana S-1',
    sumber: 'Estimasi rumpun jabatan pelaksana S-1 (KepmenPANRB Nomor 11 Tahun 2024)',
    tanggal: '2024-01-12',
    catatan: 'Estimasi kelas jabatan 7 untuk pelaksana S-1; verifikasi lanjut merujuk Permendikdasmen kelas jabatan.',
  },
  {
    match: 'ahli pertama',
    mode: 'includes',
    kelasJabatan: 8,
    kategoriJabatan: 'Fungsional Ahli Pertama',
    sumber: 'Standar evaluasi jabatan fungsional jenjang Ahli Pertama (Permenkum 39/2025, Permenham 8/2025, PermenPANRB)',
    tanggal: '2025-03-27',
    catatan: 'Jabatan Fungsional Ahli Pertama umumnya kelas jabatan 8.',
  },
];

/**
 * Referensi Tukin (100% PNS) per instansi pada dataset CPNS Informatika 2026.
 * Sumber utama: lampiran Perpres tukin masing-masing instansi (JDIH BPK / peraturan.go.id).
 * Instansi yang angkanya belum terverifikasi ditandai null agar memicu fallback + alert.
 */
export const TUKIN_INSTANSI_LIST: TukinInstansiRef[] = [
  {
    instansi: 'Kementerian Kehutanan',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 34 Tahun 2025',
    tanggalAturan: '2025-03-27',
    keyakinan: 'tinggi',
    catatan: 'Lampiran Perpres terbaca bersih; kelas 8 = Rp4.595.150, kelas 7 = Rp3.915.950.',
  },
  {
    instansi: 'Kementerian Hukum',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 28 Tahun 2025 & Permenkum Nomor 39 Tahun 2025',
    tanggalAturan: '2025-03-27',
    keyakinan: 'tinggi',
    catatan: 'Lampiran Permenkum menulis langsung nominal per jabatan fungsional kelas 8.',
  },
  {
    instansi: 'Kementerian Hak Asasi Manusia',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 29 Tahun 2025 & Permenham Nomor 8 Tahun 2025',
    tanggalAturan: '2025-03-27',
    keyakinan: 'tinggi',
    catatan: 'Lampiran Permenham menulis langsung nominal per jabatan kelas 8.',
  },
  {
    instansi: 'Kementerian Pendidikan Dasar dan Menengah',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 18 Tahun 2025',
    tanggalAturan: '2025-03-27',
    keyakinan: 'tinggi',
    catatan: 'Mengikuti tabel 17 kelas Perpres 18/2025 (berlaku efektif 1 Januari 2025).',
  },
  {
    instansi: 'Kementerian Pendidikan Tinggi, Sains, dan Teknologi',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 19 Tahun 2025',
    tanggalAturan: '2025-03-27',
    keyakinan: 'tinggi',
    catatan: 'Terverifikasi dari Perpres 19/2025 (berlaku efektif 1 Januari 2025).',
  },
  {
    instansi: 'Kementerian Luar Negeri',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 124 Tahun 2018 (mencabut Perpres 149/2015)',
    tanggalAturan: '2018-11-28',
    keyakinan: 'tinggi',
    catatan: 'Perpres 149/2015 telah dicabut dan diganti Perpres 124/2018 (kelas 8 = Rp4.595.150).',
  },
  {
    instansi: 'Badan Pengawasan Keuangan dan Pembangunan',
    kelas: { 7: 5_079_000, 8: 6_349_000 },
    dasarHukum: 'Perpres Nomor 34 Tahun 2023',
    tanggalAturan: '2023-06-15',
    keyakinan: 'tinggi',
    catatan: 'Menggunakan tangga tukin khusus BPKP (17 kelas).',
  },
  {
    instansi: 'Badan Intelijen Negara',
    kelas: { 7: 5_079_000, 8: 6_349_000 },
    dasarHukum: 'Perpres Nomor 203 Tahun 2024',
    tanggalAturan: '2024-12-23',
    keyakinan: 'tinggi',
    catatan: 'Terverifikasi dari Perpres 203/2024 (kelas 7 = Rp5.079.000, kelas 8 = Rp6.349.000).',
  },
  {
    instansi: 'Kepolisian Negara',
    kelas: { 7: 2_928_000, 8: 3_319_000 },
    dasarHukum: 'Perpres Nomor 103 Tahun 2018 (PNS Polri)',
    tanggalAturan: '2018-10-31',
    keyakinan: 'tinggi',
    catatan: 'Data Perpres 2018; belum ada Perpres revisi nominal tukin hingga 2026.',
  },
  {
    instansi: 'Kementerian Imigrasi dan Pemasyarakatan',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 30 Tahun 2025',
    tanggalAturan: '2025-03-27',
    keyakinan: 'sedang',
    catatan: 'Estimasi dari tabel 18 kelas Perpres 30/2025 (PDF hasil scan/OCR).',
  },
  {
    instansi: 'Kejaksaan Republik Indonesia',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 29 Tahun 2020',
    tanggalAturan: '2020-02-11',
    keyakinan: 'sedang',
    catatan: 'Estimasi dari tabel 18 kelas Perpres 29/2020.',
  },
  {
    instansi: 'Kementerian Pertanian',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 121 Tahun 2018 jo. Permentan 20/2025 & 38/2025',
    tanggalAturan: '2018-11-28',
    keyakinan: 'sedang',
    catatan: 'Nominal dasar mengacu Perpres 121/2018 (belum ada revisi Perpres baru).',
  },
  {
    instansi: 'Kementerian Kelautan dan Perikanan',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 131 Tahun 2017 jo. Permen KKP 10/2025',
    tanggalAturan: '2017-12-20',
    keyakinan: 'sedang',
    catatan: 'Nominal dasar mengacu Perpres 131/2017 (belum ada revisi Perpres baru).',
  },
  {
    instansi: 'Kementerian Koperasi',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 50 Tahun 2024',
    tanggalAturan: '2024-04-05',
    keyakinan: 'sedang',
    catatan: 'Mengikuti tangga standar 17 kelas Perpres 50/2024.',
  },
  {
    instansi: 'Badan Pusat Statistik',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 99 Tahun 2018 jo. Peraturan BPS 3/2024',
    tanggalAturan: '2018-10-18',
    keyakinan: 'sedang',
    catatan: 'Nominal dasar mengacu Perpres 99/2018 (belum ada revisi Perpres baru).',
  },
  {
    instansi: 'Kementerian Keuangan',
    kelas: { 7: 3_864_000, 8: 3_980_000 },
    dasarHukum: 'Perpres Nomor 156 Tahun 2014 jo. Perpres Nomor 111 Tahun 2017 (non-DJP)',
    tanggalAturan: '2017-12-13',
    keyakinan: 'sedang',
    catatan: 'Nominal unit non-DJP (27 kelas). Unit Direktorat Jenderal Pajak (DJP) menggunakan skema khusus Perpres 37/2015 yang lebih tinggi.',
  },
  {
    instansi: 'Badan Gizi Nasional',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 74 Tahun 2025 (nomor terkonfirmasi via Peraturan BGN 4/2025)',
    tanggalAturan: '2025-07-01',
    keyakinan: 'sedang',
    catatan: 'PDF Perpres 74/2025 belum tersedia di JDIH BPK; angka berasal dari sumber sekunder tangga 17 kelas standar 2024–2025.',
  },
  {
    instansi:
      'Kementerian Kependudukan Dan Pembangunan Keluarga/Badan Kependudukan Dan Keluarga Berencana Nasional',
    kelas: { 7: 3_915_950, 8: 4_595_150 },
    dasarHukum: 'Perpres Nomor 4 Tahun 2024 (ex BKKBN)',
    tanggalAturan: '2024-01-12',
    keyakinan: 'sedang',
    catatan: 'Mengacu Perpres tukin BKKBN 2024 (17 kelas standar); belum ditemukan Perpres khusus nomenklatur kementerian baru.',
  },
  {
    instansi: 'Mahkamah Agung RI',
    kelas: { 7: null, 8: null },
    dasarHukum: 'Perpres Nomor 8 Tahun 2020 (belum terverifikasi)',
    tanggalAturan: '2020-01-17',
    keyakinan: 'rendah',
    catatan:
      'Lampiran Perpres 8/2020 memakai 3 tingkat per kelas (min/medium/maks) dengan hasil OCR tidak konsisten antar sumber; sementara memakai rentang gaji resmi formasi SSCASN.',
  },
];

export const TUKIN_BY_INSTANSI: Record<string, TukinInstansiRef> = Object.fromEntries(
  TUKIN_INSTANSI_LIST.map((item) => [item.instansi, item]),
);
