import {
  GAJI_POKOK_III_A_MKG_0,
  JABATAN_KELAS_RULES,
  PERSEN_CPNS,
  POTONGAN_REF,
  TUKIN_BY_INSTANSI,
  TUNJANGAN_KELUARGA_REF,
  TUNJANGAN_PANGAN_PER_JIWA,
  UANG_MAKAN_GOL_III_PER_HARI,
  type JabatanKelasRule,
  type TukinInstansiRef,
} from '../data/gaji-referensi';

export interface GajiInput {
  instansi: string;
  jabatan: string;
  menikah: boolean;
  jumlahAnak: number; // 0..2
  hariMakan: number; // default 22
  tahun: number; // default 2026
  tunjanganLain: number; // default 0
  /** Rentang gaji dari formasi SSCASN (hanya dipakai jika fallback) */
  fallbackGajiMin?: number | null;
  fallbackGajiMax?: number | null;
}

export interface GajiBreakdown {
  gajiPokok: number;
  tunjanganPasangan: number;
  tunjanganAnak: number;
  tunjanganKeluarga: number;
  tunjanganPangan: number;
  uangMakan: number;
  tukin: number;
  tunjanganLain: number;
  penghasilanKotor: number;
  potonganPensiun: number;
  potonganTht: number;
  potonganBpjs: number;
  totalPotongan: number;
  gajiBersih: number;
}

export interface GajiCalculationSuccess {
  mode: 'tukin';
  kelasJabatan: number;
  jabatanRule: JabatanKelasRule;
  tukinRef: TukinInstansiRef;
  jumlahJiwaPangan: number;
  cpns: GajiBreakdown;
  pns: GajiBreakdown;
  selisihBulanan: number;
  selisihTahunan: number;
}

export interface GajiCalculationFallback {
  mode: 'fallback';
  alasan: string;
  kelasJabatan: number | null;
  jabatanRule: JabatanKelasRule | null;
  tukinRef: TukinInstansiRef | null;
  gajiMin: number | null;
  gajiMax: number | null;
}

export type GajiCalculationResult = GajiCalculationSuccess | GajiCalculationFallback;

export function resolveJabatanKelas(jabatan: string): JabatanKelasRule | null {
  const norm = jabatan.trim().toLowerCase();
  if (!norm) return null;
  for (const rule of JABATAN_KELAS_RULES) {
    if (rule.mode === 'exact' && norm === rule.match) return rule;
    if (rule.mode === 'includes' && norm.includes(rule.match)) return rule;
  }
  return null;
}

function hitungRincian(params: {
  skala: number; // 0.8 untuk CPNS, 1.0 untuk PNS
  tukinPenuh: number;
  menikah: boolean;
  jumlahAnak: number;
  hariMakan: number;
  tunjanganLain: number;
}): { breakdown: GajiBreakdown; jumlahJiwaPangan: number } {
  const anak = Math.max(0, Math.min(TUNJANGAN_KELUARGA_REF.maksAnak, Math.floor(params.jumlahAnak || 0)));
  const hari = Math.max(0, Math.min(31, Math.floor(params.hariMakan || 0)));
  const lain = Math.max(0, Math.round(params.tunjanganLain || 0));

  const gajiPokok = Math.round(GAJI_POKOK_III_A_MKG_0.nilai * params.skala);
  const tunjanganPasangan = params.menikah
    ? Math.round(gajiPokok * TUNJANGAN_KELUARGA_REF.pasanganPersen.nilai)
    : 0;
  const tunjanganAnak = Math.round(gajiPokok * TUNJANGAN_KELUARGA_REF.anakPersenPerAnak.nilai * anak);
  const tunjanganKeluarga = tunjanganPasangan + tunjanganAnak;

  const jumlahJiwaPangan = Math.min(4, 1 + (params.menikah ? 1 : 0) + anak);
  const tunjanganPangan = jumlahJiwaPangan * TUNJANGAN_PANGAN_PER_JIWA.nilai;
  const uangMakan = hari * UANG_MAKAN_GOL_III_PER_HARI.nilai;
  const tukin = Math.round(params.tukinPenuh * params.skala);

  const penghasilanKotor =
    gajiPokok + tunjanganKeluarga + tunjanganPangan + uangMakan + tukin + lain;

  // Dasar IWP (Pensiun 4,75% + THT 3,25%): Gaji Pokok + Tunjangan Keluarga
  const dasarIwp = gajiPokok + tunjanganKeluarga;
  const potonganPensiun = Math.round(dasarIwp * POTONGAN_REF.iuranPensiun.nilai);
  const potonganTht = Math.round(dasarIwp * POTONGAN_REF.tht.nilai);

  // Dasar BPJS Kesehatan 1%: Gaji Pokok + Tunjangan Keluarga + Tukin (plafon Rp12.000.000/bulan)
  const dasarBpjs = Math.min(POTONGAN_REF.bpjsPlafonBulanan, gajiPokok + tunjanganKeluarga + tukin);
  const potonganBpjs = Math.round(dasarBpjs * POTONGAN_REF.bpjsKesehatan.nilai);

  const totalPotongan = potonganPensiun + potonganTht + potonganBpjs;
  const gajiBersih = Math.max(0, penghasilanKotor - totalPotongan);

  return {
    jumlahJiwaPangan,
    breakdown: {
      gajiPokok,
      tunjanganPasangan,
      tunjanganAnak,
      tunjanganKeluarga,
      tunjanganPangan,
      uangMakan,
      tukin,
      tunjanganLain: lain,
      penghasilanKotor,
      potonganPensiun,
      potonganTht,
      potonganBpjs,
      totalPotongan,
      gajiBersih,
    },
  };
}

export function calculateGaji(input: GajiInput): GajiCalculationResult {
  const tukinRef = TUKIN_BY_INSTANSI[input.instansi] ?? null;
  const jabatanRule = resolveJabatanKelas(input.jabatan);

  if (!tukinRef) {
    return {
      mode: 'fallback',
      alasan: 'Data Tukin instansi belum tersedia di referensi kalkulator.',
      kelasJabatan: jabatanRule?.kelasJabatan ?? null,
      jabatanRule,
      tukinRef: null,
      gajiMin: input.fallbackGajiMin ?? null,
      gajiMax: input.fallbackGajiMax ?? null,
    };
  }

  if (!jabatanRule) {
    return {
      mode: 'fallback',
      alasan: `Kelas jabatan untuk "${input.jabatan}" belum dipetakan pada referensi kalkulator.`,
      kelasJabatan: null,
      jabatanRule: null,
      tukinRef,
      gajiMin: input.fallbackGajiMin ?? null,
      gajiMax: input.fallbackGajiMax ?? null,
    };
  }

  const tukinPenuh = tukinRef.kelas[jabatanRule.kelasJabatan];
  if (tukinPenuh === null || tukinPenuh === undefined) {
    return {
      mode: 'fallback',
      alasan:
        tukinRef.catatan ||
        `Nominal Tukin kelas jabatan ${jabatanRule.kelasJabatan} untuk ${tukinRef.instansi} belum terverifikasi.`,
      kelasJabatan: jabatanRule.kelasJabatan,
      jabatanRule,
      tukinRef,
      gajiMin: input.fallbackGajiMin ?? null,
      gajiMax: input.fallbackGajiMax ?? null,
    };
  }

  const cpnsRes = hitungRincian({
    skala: PERSEN_CPNS,
    tukinPenuh,
    menikah: input.menikah,
    jumlahAnak: input.jumlahAnak,
    hariMakan: input.hariMakan,
    tunjanganLain: input.tunjanganLain,
  });

  const pnsRes = hitungRincian({
    skala: 1,
    tukinPenuh,
    menikah: input.menikah,
    jumlahAnak: input.jumlahAnak,
    hariMakan: input.hariMakan,
    tunjanganLain: input.tunjanganLain,
  });

  const selisihBulanan = pnsRes.breakdown.gajiBersih - cpnsRes.breakdown.gajiBersih;
  const selisihTahunan = selisihBulanan * 12;

  return {
    mode: 'tukin',
    kelasJabatan: jabatanRule.kelasJabatan,
    jabatanRule,
    tukinRef,
    jumlahJiwaPangan: cpnsRes.jumlahJiwaPangan,
    cpns: cpnsRes.breakdown,
    pns: pnsRes.breakdown,
    selisihBulanan,
    selisihTahunan,
  };
}

export function fmtRupiah(value: number): string {
  return `Rp${Math.round(value).toLocaleString('id-ID')}`;
}
