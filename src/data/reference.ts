import type { FormasiRow, SchedItem, SchedPhase, SkbProfile } from '../types';

const MDASH = '\u2014';
const NDASH = '\u2013';

export const SKD_ROWS = [
  { nama: 'Tes Wawasan Kebangsaan (TWK)', soal: '30', nab: '65' },
  { nama: 'Tes Intelegensia Umum (TIU)', soal: '35', nab: '80' },
  { nama: 'Tes Karakteristik Pribadi (TKP)', soal: '45', nab: '166' },
];

export const SKB_PROFILES: Record<string, SkbProfile> = {
  'Badan Gizi Nasional': {
    tipe: 'cat',
    badge: 'SKB CAT',
    label: 'Full CAT BKN (tanpa tes non-CAT)',
    cakupan: 'Semua jabatan',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN (substansi jabatan)', bobot: '100%', sifat: MDASH, gugur: false },
    ],
    catatan: 'Durasi 90 menit (80-100 soal sesuai jabatan). Tidak ada wawancara, psikotes, atau tes kesamaptaan tambahan.',
    sumber: 'Pengumuman CPNS 2026 Badan Gizi Nasional (bgn.go.id).',
  },
  'Badan Intelijen Negara': {
    tipe: 'mix',
    badge: 'SKB khusus',
    label: 'Tes psikologi, kesehatan, dan kesamaptaan',
    cakupan: 'Semua jabatan BIN',
    total: '100%',
    items: [
      { nama: 'Tes Psikologi (Psikotes)', bobot: '70%', sifat: 'Dapat menggugurkan (TMS)', gugur: true },
      { nama: 'Tes Kesehatan Fisik dan Jiwa', bobot: '25%', sifat: 'Dapat menggugurkan (TMS)', gugur: true },
      { nama: 'Tes Kesegaran Jasmani (Kesamaptaan)', bobot: '5%', sifat: MDASH, gugur: false },
      { nama: 'Pendalaman Mental Ideologi & Pantukhir', bobot: MDASH, sifat: 'Syarat kelulusan akhir', gugur: true },
    ],
    catatan: 'Rangkaian SKB BIN dilaksanakan terpusat dengan standar kelayakan kesehatan dan psikologis khusus intelijen.',
    sumber: 'Pengumuman seleksi CPNS 2026 Badan Intelijen Negara (BIN).',
  },
  'Badan Pengawasan Keuangan dan Pembangunan': {
    tipe: 'mix',
    badge: 'SKB campuran',
    label: 'Campuran (CAT + non-CAT)',
    cakupan: 'Semua jabatan',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN', bobot: '50%', sifat: MDASH, gugur: false },
      { nama: 'Psikotes', bobot: '40%', sifat: 'Menggugurkan (NAB 61)', gugur: true },
      { nama: 'Wawancara', bobot: '10%', sifat: MDASH, gugur: false },
    ],
    sumber: 'Pengumuman CPNS 2026 BPKP (bpkp.go.id).',
  },
  'Badan Pusat Statistik': {
    tipe: 'cat',
    badge: 'SKB CAT',
    label: 'Full CAT BKN (tanpa tes non-CAT)',
    cakupan: 'Semua jabatan (Statistisi & Pranata Komputer)',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN (substansi jabatan)', bobot: '100%', sifat: MDASH, gugur: false },
    ],
    catatan: 'BPS menerapkan SKB 100% CAT BKN tanpa wawancara, psikotes, atau tes fisik tambahan. Nilai akhir diintegrasikan 40% SKD + 60% SKB CAT.',
    sumber: 'Pengumuman resmi BPS No. B-2/02000/KP.100/2026 (casn.bps.go.id).',
  },
  'Kejaksaan Republik Indonesia': {
    tipe: 'mix',
    badge: 'SKB campuran',
    label: 'Campuran (CAT + non-CAT)',
    cakupan: 'Sandiman Ahli Pertama & jabatan teknis',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN', bobot: '50%', sifat: MDASH, gugur: false },
      { nama: 'Tes Praktik Kerja (simulasi insiden keamanan informasi)', bobot: '40%', sifat: MDASH, gugur: false },
      { nama: 'Wawancara', bobot: '10%', sifat: MDASH, gugur: false },
      { nama: 'Tes Kesehatan Jasmani, Kesehatan Jiwa & Psikotes', bobot: MDASH, sifat: 'Menggugurkan (wajib MS)', gugur: true },
    ],
    sumber: 'Pengumuman Kejaksaan RI No. PENG-1/C/Cp.2/11/2026 (kejaksaan.go.id).',
  },
  'Kementerian Hak Asasi Manusia': {
    tipe: 'mix',
    badge: 'SKB campuran',
    label: 'Campuran (CAT + non-CAT)',
    cakupan: 'Semua jabatan',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN (substansi jabatan)', bobot: '50%', sifat: MDASH, gugur: false },
      { nama: 'Tes Praktik Kerja', bobot: '40%', sifat: MDASH, gugur: false },
      { nama: 'Wawancara', bobot: '10%', sifat: MDASH, gugur: false },
    ],
    sumber: 'Pengumuman Kementerian HAM No. SEK-1143.KP.02.01 Tahun 2026 (kemenham.go.id).',
  },
  'Kementerian Hukum': {
    tipe: 'cat',
    badge: 'SKB CAT',
    label: 'Full CAT BKN (tanpa tes non-CAT)',
    cakupan: 'Semua jabatan',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN (substansi jabatan)', bobot: '100%', sifat: MDASH, gugur: false },
    ],
    catatan: 'Pasca pemisahan kementerian, CPNS Kementerian Hukum 2026 menerapkan SKB 100% CAT BKN tanpa wawancara, psikotes, praktik kerja, maupun kesamaptaan.',
    sumber: 'Pengumuman Kementerian Hukum No. SEK.2-KP.02.01-326 Tahun 2026 (casn.kemenkum.go.id).',
  },
  'Kementerian Imigrasi dan Pemasyarakatan': {
    tipe: 'mix',
    badge: 'SKB campuran',
    label: 'Campuran (CAT + non-CAT)',
    cakupan: 'Kualifikasi S-1 / Ahli Pertama',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN (substansi jabatan)', bobot: '70%', sifat: MDASH, gugur: false },
      { nama: 'Tes Kesehatan', bobot: '20%', sifat: 'Menggugurkan', gugur: true },
      { nama: 'Wawancara', bobot: '10%', sifat: MDASH, gugur: false },
    ],
    catatan: 'Tes Kesamaptaan berlaku khusus jabatan Pemula (SLTA), tidak untuk formasi S-1 Informatika. Verifikasi detail syarat medis di portal CASN Kemenimipas.',
    sumber: 'Pengumuman CPNS 2026 Kemenimipas (seleksicasn.kemenimipas.go.id).',
  },
  'Kementerian Kehutanan': {
    tipe: 'mix',
    badge: 'SKB campuran',
    label: 'CAT BKN (+ non-CAT pada jabatan tertentu)',
    cakupan: 'Jabatan teknis / TIK (cek lampiran)',
    total: 'Sesuai lampiran',
    items: [
      { nama: 'SKB CAT BKN', bobot: 'Utama', sifat: MDASH, gugur: false },
      { nama: 'SKB Tambahan Non-CAT (jika disyaratkan jabatan)', bobot: 'Cek pengumuman', sifat: 'Kesamaptaan khusus jabatan lapangan', gugur: false },
    ],
    catatan: 'Jabatan lapangan (Polhut/Manggala Agni) mensyaratkan kesehatan & kesamaptaan. Pastikan rincian SKB posisi TIK pada lampiran resmi Kemenhut.',
    sumber: 'Pengumuman Sekjen Kemenhut No. PG.2/MENHUT-SETJEN/ROSDM/PEG.02/11/2026 (casn.kehutanan.go.id).',
  },
  'Kementerian Kelautan dan Perikanan': {
    tipe: 'mix',
    badge: 'SKB campuran',
    label: 'Campuran (CAT + non-CAT)',
    cakupan: 'Jenjang S-1 / D-IV (selain Awak Kapal)',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN', bobot: '50%', sifat: MDASH, gugur: false },
      { nama: 'Situational Judgement Test (SJT)', bobot: '20%', sifat: MDASH, gugur: false },
      { nama: 'Tes Intelligence Quotient (IQ)', bobot: '20%', sifat: MDASH, gugur: false },
      { nama: 'Tes Potensi & Kepribadian Karakter', bobot: '10%', sifat: MDASH, gugur: false },
    ],
    catatan: 'SKB tambahan (SJT, IQ, dan Tes Potensi) untuk jenjang S-1/D-IV umumnya dilaksanakan secara daring dengan pengawasan kamera.',
    sumber: 'Pengumuman KKP No. B.1389/SJ/KP.310/XI/2026 (sdmao.kkp.go.id).',
  },
  'Kementerian Kependudukan Dan Pembangunan Keluarga/Badan Kependudukan Dan Keluarga Berencana Nasional': {
    tipe: 'cat',
    badge: 'SKB CAT',
    label: 'Full CAT BKN (tanpa tes non-CAT)',
    cakupan: 'Semua jabatan',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN (substansi jabatan)', bobot: '100%', sifat: MDASH, gugur: false },
    ],
    catatan: 'Tidak ada wawancara, psikotes, atau tes fisik tambahan di luar CAT BKN.',
    sumber: 'Pengumuman Kemendukbangga/BKKBN No. 7608/KP.02.02/B4/2026 (bkkbn.go.id).',
  },
  'Kementerian Keuangan': {
    tipe: 'mix',
    badge: 'SKB campuran',
    label: 'Campuran (CAT + non-CAT)',
    cakupan: 'Semua jabatan Kemenkeu',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN', bobot: '50%', sifat: MDASH, gugur: false },
      { nama: 'Psikotes', bobot: '30%', sifat: 'Ada ambang batas / menggugurkan', gugur: true },
      { nama: 'Tes Kesehatan dan Kebugaran (TKK)', bobot: '20%', sifat: 'Menggugurkan (TMS)', gugur: true },
    ],
    catatan: 'Rangkaian wawancara/asesmen lanjutan mengikuti petunjuk teknis resmi Kemenkeu.',
    sumber: 'Pengumuman resmi CPNS Kementerian Keuangan (rekrutmen.kemenkeu.go.id).',
  },
  'Kementerian Koperasi': {
    tipe: 'cat',
    badge: 'SKB CAT',
    label: 'Full CAT BKN (tanpa tes non-CAT)',
    cakupan: 'Semua jabatan',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN (substansi jabatan)', bobot: '100%', sifat: MDASH, gugur: false },
    ],
    catatan: 'Terdapat afirmasi tambahan nilai 10% dari nilai maksimal SKB khusus pelamar SDM KDKMP/KNMP dengan nilai TPK >= 120.',
    sumber: 'Pengumuman Kemenkop No. 12/Pum/SM.KOP/2026 (kop.go.id).',
  },
  'Kementerian Luar Negeri': {
    tipe: 'mix',
    badge: 'SKB campuran',
    label: 'Campuran (CAT + non-CAT)',
    cakupan: 'Semua jabatan Kemlu',
    total: '100%',
    items: [
      { nama: 'Tes Substansi Jabatan (CAT BKN)', bobot: '50%', sifat: MDASH, gugur: false },
      { nama: 'Tes Kemampuan Bahasa Asing', bobot: '40%', sifat: MDASH, gugur: false },
      { nama: 'Tes Esai dan Wawancara Substansi', bobot: '10%', sifat: MDASH, gugur: false },
      { nama: 'Pemeriksaan Kesehatan Fisik & Psikis / Psikotes', bobot: MDASH, sifat: 'Menggugurkan (wajib MS)', gugur: true },
    ],
    sumber: 'Pengumuman CPNS 2026 Kementerian Luar Negeri (kemlu.go.id).',
  },
  'Kementerian Pendidikan Dasar dan Menengah': {
    tipe: 'mix',
    badge: 'SKB campuran',
    label: 'CAT BKN (+ potensi SKB tambahan)',
    cakupan: 'Jabatan teknis non-guru (cek lampiran)',
    total: 'Sesuai lampiran',
    items: [
      { nama: 'SKB CAT BKN', bobot: 'Utama (50-100%)', sifat: MDASH, gugur: false },
      { nama: 'SKB Tambahan Non-CAT (bila tercantum di lampiran)', bobot: 'Cek pengumuman', sifat: 'Praktik mengajar khusus JF Guru', gugur: false },
    ],
    catatan: 'Rincian CAT 50% + Praktik Mengajar 35% + Bahasa Inggris 15% berlaku khusus JF Guru. Untuk jabatan teknis TIK non-guru, pastikan lampiran resmi Kemendikdasmen.',
    sumber: 'Pengumuman CPNS 2026 Kemendikdasmen (casn.kemendikdasmen.go.id).',
  },
  'Kementerian Pendidikan Tinggi, Sains, dan Teknologi': {
    tipe: 'cat',
    badge: 'SKB CAT',
    label: 'Full CAT BKN (tenaga teknis umum)',
    cakupan: 'Jabatan teknis non-dosen (di luar SMA Unggul Garuda)',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN (substansi jabatan)', bobot: '100%', sifat: MDASH, gugur: false },
    ],
    catatan: 'SKB tambahan (wawancara & microteaching) hanya berlaku untuk JF Dosen dan unit khusus SMA Unggul Garuda Baru.',
    sumber: 'Pengumuman CPNS 2026 Kemdiktisaintek (osdm.kemdiktisaintek.go.id/pengadaan).',
  },
  'Kementerian Pertanian': {
    tipe: 'mix',
    badge: 'SKB campuran',
    label: 'Campuran (CAT + non-CAT)',
    cakupan: 'Sesuai kelompok jabatan',
    total: 'Sesuai lampiran',
    items: [
      { nama: 'SKB CAT BKN', bobot: 'Utama', sifat: MDASH, gugur: false },
      { nama: 'SKB Tambahan Non-CAT', bobot: 'Cek pengumuman', sifat: 'Sesuai lampiran jabatan', gugur: false },
    ],
    catatan: 'Jadwal resmi Kementan 2026 memuat SKB CAT BKN (30 Mar-6 Apr 2027) dan SKB Non-CAT (3-12 Apr 2027). Cek rincian bobot per jabatan di portal resmi Kementan.',
    sumber: 'Pengumuman Kementan No. B-3728/KP.110/A2/11/2026 (casn.pertanian.go.id).',
  },
  'Kepolisian Negara': {
    tipe: 'mix',
    badge: 'SKB campuran',
    label: 'Campuran (CAT + non-CAT)',
    cakupan: 'CPNS Polri (PNS sipil pendukung)',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN', bobot: '70%', sifat: MDASH, gugur: false },
      { nama: 'Tes Psikologi Polri', bobot: '30%', sifat: MDASH, gugur: false },
      { nama: 'Pemeriksaan Kesehatan (Rikkes)', bobot: MDASH, sifat: 'Menggugurkan (Stakes 4 = TMS)', gugur: true },
      { nama: 'Penelusuran Mental Kepribadian (PMK)', bobot: MDASH, sifat: 'Menggugurkan (nilai < 60 = TMS)', gugur: true },
    ],
    catatan: 'Tidak ada tes kesamaptaan jasmani berat (berbeda dari jalur Akpol/Bintara).',
    sumber: 'Pengumuman Kapolri No. Peng/33/XI/KEP./2026 (polri.go.id).',
  },
  'Mahkamah Agung RI': {
    tipe: 'mix',
    badge: 'SKB campuran',
    label: 'Campuran (CAT + non-CAT)',
    cakupan: 'Jabatan teknis (selain Calon Hakim & Pengamanan)',
    total: '100%',
    items: [
      { nama: 'SKB CAT BKN', bobot: '50%', sifat: MDASH, gugur: false },
      { nama: 'Tes Potensi Akademik (bermuatan MA & Peradilan)', bobot: '40%', sifat: MDASH, gugur: false },
      { nama: 'Wawancara', bobot: '10%', sifat: MDASH, gugur: false },
    ],
    sumber: 'Pengumuman Sekretaris MA No. 34/SEK/PENG.KP1.1.2/XI/2026 (rekrutmen.mahkamahagung.go.id).',
  },
};

export function getSkbProfile(r: Pick<FormasiRow, 'instansi' | 'lokasi' | 'jabatan'>): SkbProfile {
  if (
    r.instansi === 'Kementerian Pendidikan Tinggi, Sains, dan Teknologi' &&
    String(r.lokasi || '').includes('SMA Unggul Garuda')
  ) {
    return {
      tipe: 'mix',
      badge: 'SKB campuran',
      label: 'Campuran (CAT + non-CAT)',
      cakupan: 'Penempatan SMA Unggul Garuda Baru (Tenaga Kependidikan / Pelaksana)',
      total: 'Sesuai lampiran',
      items: [
        { nama: 'SKB CAT BKN', bobot: 'Utama', sifat: MDASH, gugur: false },
        { nama: 'Psikotes', bobot: 'Cek lampiran', sifat: 'Sesuai ketentuan SMA Unggul Garuda', gugur: false },
        { nama: 'Wawancara', bobot: 'Cek lampiran', sifat: MDASH, gugur: false },
      ],
      catatan: 'Unit penempatan SMA Unggul Garuda Baru memiliki SKB tambahan Psikotes dan Wawancara di luar CAT BKN.',
      sumber: 'Pengumuman CPNS 2026 Kemdiktisaintek (osdm.kemdiktisaintek.go.id/pengadaan).',
    };
  }
  return (
    SKB_PROFILES[r.instansi] || {
      tipe: 'mix',
      badge: 'SKB',
      label: 'Cek pengumuman instansi',
      cakupan: r.jabatan,
      total: 'Sesuai lampiran',
      items: [{ nama: 'SKB CAT BKN (+ tambahan bila ada)', bobot: 'Cek pengumuman', sifat: MDASH, gugur: false }],
      sumber: 'Portal resmi instansi & SSCASN BKN.',
    }
  );
}

export const SCHED_PHASES: SchedPhase[] = [
  { id: 'adm', nama: 'Administrasi', short: 'Adm', rentang: `25 Nov 2026 ${NDASH} 16 Jan 2027`, start: '2026-11-25', end: '2027-01-16' },
  { id: 'skd', nama: 'SKD CAT', short: 'SKD', rentang: `17 Jan ${NDASH} 7 Mar 2027`, start: '2027-01-17', end: '2027-03-07' },
  { id: 'skb', nama: 'SKB', short: 'SKB', rentang: `16 Mar ${NDASH} 12 Apr 2027`, start: '2027-03-16', end: '2027-04-12' },
  { id: 'akhir', nama: 'Kelulusan', short: 'Akhir', rentang: `13 Apr ${NDASH} 30 Apr 2027`, start: '2027-04-13', end: '2027-04-30' },
  { id: 'nip', nama: 'DRH & NIP', short: 'NIP', rentang: `28 Apr ${NDASH} 27 Jun 2027`, start: '2027-04-28', end: '2027-06-27' },
];

export const SCHED_ITEMS: SchedItem[] = [
  { no: 1, phase: 'adm', key: true, nama: 'Pengumuman Seleksi', start: '2026-11-25', end: '2026-12-09' },
  { no: 2, phase: 'adm', key: true, nama: 'Pendaftaran Seleksi (SSCASN)', start: '2026-11-27', end: '2026-12-21' },
  { no: 3, phase: 'adm', key: false, nama: 'Seleksi Administrasi', start: '2026-11-27', end: '2027-01-04' },
  { no: 4, phase: 'adm', key: true, nama: 'Pengumuman Hasil Seleksi Administrasi', start: '2027-01-05', end: '2027-01-08' },
  { no: 5, phase: 'adm', key: false, nama: 'Masa Sanggah Administrasi', start: '2027-01-09', end: '2027-01-11' },
  { no: 6, phase: 'adm', key: false, nama: 'Jawab Sanggah Administrasi', start: '2027-01-09', end: '2027-01-13' },
  { no: 7, phase: 'adm', key: false, nama: 'Pengumuman Pasca Masa Sanggah Administrasi', start: '2027-01-14', end: '2027-01-16' },
  { no: 8, phase: 'skd', key: false, nama: 'Pemetaan Titik Lokasi SKD', start: '2027-01-17', end: '2027-01-22' },
  { no: 9, phase: 'skd', key: false, nama: 'Penjadwalan SKD CPNS', start: '2027-01-23', end: '2027-01-26' },
  { no: 10, phase: 'skd', key: false, nama: 'Pengumuman Daftar Peserta, Waktu, dan Tempat SKD', start: '2027-01-27', end: '2027-02-01' },
  { no: 11, phase: 'skd', key: true, nama: 'Pelaksanaan SKD CPNS (CAT BKN)', start: '2027-02-02', end: '2027-02-21', tag: 'cat', tagLabel: 'CAT BKN' },
  { no: 12, phase: 'skd', key: false, nama: 'Pengolahan Nilai SKD', start: '2027-02-17', end: '2027-02-28' },
  { no: 13, phase: 'skd', key: true, nama: 'Pengumuman Hasil SKD', start: '2027-03-01', end: '2027-03-07' },
  { no: 14, phase: 'skb', key: false, nama: 'Pemetaan Titik Lokasi SKB dengan CAT', start: '2027-03-16', end: '2027-03-17' },
  { no: 15, phase: 'skb', key: true, nama: 'Pemilihan Titik Lokasi SKB CAT oleh Peserta', start: '2027-03-18', end: '2027-03-20' },
  { no: 16, phase: 'skb', key: false, nama: 'Penjadwalan SKB dengan CAT', start: '2027-03-21', end: '2027-03-23' },
  { no: 17, phase: 'skb', key: false, nama: 'Pengumuman Daftar Peserta, Waktu, dan Tempat SKB CAT', start: '2027-03-24', end: '2027-03-29' },
  { no: 18, phase: 'skb', key: true, nama: 'Pelaksanaan SKB CPNS dengan CAT', start: '2027-03-30', end: '2027-04-06', tag: 'cat', tagLabel: 'Semua Instansi (CAT)' },
  { no: 19, phase: 'skb', key: true, nama: 'Pelaksanaan SKB Non-CAT / Tambahan', start: '2027-04-03', end: '2027-04-12', tag: 'mix', tagLabel: 'Khusus Campuran' },
  { no: 20, phase: 'akhir', key: false, nama: 'Integrasi Nilai SKD dan SKB', start: '2027-04-13', end: '2027-04-17' },
  { no: 21, phase: 'akhir', key: true, nama: 'Pengumuman Hasil Kelulusan Akhir CPNS', start: '2027-04-15', end: '2027-04-20' },
  { no: 22, phase: 'akhir', key: false, nama: 'Masa Sanggah Hasil Akhir', start: '2027-04-21', end: '2027-04-23' },
  { no: 23, phase: 'akhir', key: false, nama: 'Jawab Sanggah Hasil Akhir', start: '2027-04-21', end: '2027-04-27' },
  { no: 24, phase: 'akhir', key: false, nama: 'Pengumuman Pasca Sanggah Hasil Akhir', start: '2027-04-24', end: '2027-04-30' },
  { no: 25, phase: 'nip', key: true, nama: 'Pengisian Daftar Riwayat Hidup (DRH) NIP CPNS', start: '2027-04-28', end: '2027-05-27' },
  { no: 26, phase: 'nip', key: true, nama: 'Usul Penetapan NIP CPNS', start: '2027-05-28', end: '2027-06-27' },
];
