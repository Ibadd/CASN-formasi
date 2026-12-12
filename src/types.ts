export type BasisType = 'pelamar' | 'submit';
export type SkbType = 'cat' | 'mix';
export type RatioTier = 'g' | 'a' | 'r';
export type MenuId = 'ringkasan' | 'formasi' | 'instansi' | 'jadwal' | 'gaji' | 'bandingkan';
export type SortKey = 'peluang' | 'rasio' | 'kebutuhan' | 'gaji' | 'jurusan';
export type InstSortKey = 'longgar' | 'ketat' | 'ti' | 'pelamar';

export interface FormasiRow {
  id: string;
  instansi: string;
  jabatan: string;
  pendidikan: string;
  jenis: string;
  kebutuhan: number;
  lokasi: string;
  usiaMin: number;
  usiaMax: number;
  gajiMin: number;
  gajiMax: number;
  tugas: string;
  dokumen: string[];
  provinsi: string;
  kabkota: string;
  dasarWilayah: string;
  zona: string;
  totalJurusanPesaing: number;
  daftarJurusanLengkap: string[];
  kategori: 'Khusus TI' | 'Semi-Lintas' | 'Lintas Umum' | string;
  sumberJurusan: string;
  samapta: string;
  tesFisik: string;
  catatanSamapta: string;
  portalInstansi: string;
  linkSscasn: string;
  totalKebutuhanInstansi: number;
  pelamarBkn: number;
  submitBkn: number;
  rasioInstansiPelamar: number;
  rasioInstansiSubmit: number;
}

export interface InstansiStat {
  instansi: string;
  pelamarBkn: number;
  submitBkn: number;
  totalKebutuhanInstansi: number;
  rasioInstansiPelamar: number;
  rasioInstansiSubmit: number;
  formasiTI: number;
  kebutuhanTI: number;
  khususTI: number;
  semiLintas: number;
  lintasUmum: number;
  updatedAt?: string;
}

export interface BknNasionalStats {
  totalInstansiPusat: number;
  totalPelamar: number;
  totalSubmit: number;
  belumSubmit: number;
}

export interface BknInstansiEntry {
  pelamar: number;
  submit: number;
  totalKebutuhanInstansi: number;
  updatedAt: string;
}

export interface BknHistoryEntry {
  tanggal: string;
  label: string;
  nasional: {
    pelamar: number;
    submit: number;
  };
  instansi: Record<string, { pelamar: number; submit: number }>;
}

export interface BknStatsFile {
  metadata: {
    sumber: string;
    tanggalSnapshot: string;
    labelTanggal: string;
    batasPendaftaran: string;
    nasional: BknNasionalStats;
    catatan?: string;
  };
  instansi: Record<string, BknInstansiEntry>;
  history: BknHistoryEntry[];
}

export interface CpnsMeta {
  formasi: number;
  kebutuhan: number;
  instansi: number;
  sumberData?: string;
  totalKebutuhanSemuaInstansi?: number;
  bkn?: {
    sumber?: string;
    snapshot?: string;
    labelTanggal?: string;
    batasPendaftaran?: string;
    nasional?: {
      total_instansi_pusat?: number;
      total_pelamar?: number;
      total_submit?: number;
      belum_submit?: number;
    };
    catatan?: string;
  };
}

export interface CpnsDataset {
  meta: CpnsMeta;
  instansiStats: InstansiStat[];
  rows: FormasiRow[];
  bknHistory?: BknHistoryEntry[];
}

export interface CalcResult {
  aktual: boolean;
  pelamar?: number;
  ratio: number;
  prob: number;
  inst: number | null;
}

export interface AnnotatedRow extends FormasiRow {
  _skb: SkbType;
  _raw: number;
  _c: CalcResult;
}

export interface SkbItem {
  nama: string;
  bobot: string;
  sifat: string;
  gugur: boolean;
}

export interface SkbProfile {
  tipe: SkbType;
  badge: string;
  label: string;
  cakupan: string;
  total: string;
  items: SkbItem[];
  catatan?: string;
  sumber: string;
}

export interface SchedPhase {
  id: 'adm' | 'skd' | 'skb' | 'akhir' | 'nip';
  nama: string;
  short: string;
  rentang: string;
  start: string;
  end: string;
}

export interface SchedItem {
  no: number;
  phase: SchedPhase['id'];
  key: boolean;
  nama: string;
  start: string;
  end: string;
  tag?: 'cat' | 'mix';
  tagLabel?: string;
}

export interface FilterState {
  q: string;
  pend: string;
  inst: string;
  prov: string;
  kat: string;
  skb: '' | SkbType;
  status: '' | 'Aktual' | 'Estimasi';
  onlyFav: boolean;
  sort: SortKey;
  page: number;
  size: number;
}

export interface ToastItem {
  id: number;
  msg: string;
  kind: 'ok' | 'warn' | 'err';
  actionLabel?: string;
  actionFn?: () => void;
}
