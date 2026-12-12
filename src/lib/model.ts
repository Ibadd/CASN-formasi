import { getSkbProfile } from '../data/reference';
import type {
  AnnotatedRow,
  BasisType,
  BknStatsFile,
  CalcResult,
  CpnsDataset,
  FilterState,
  FormasiRow,
  RatioTier,
  SortKey,
} from '../types';

const nf = new Intl.NumberFormat('id-ID');
const ID_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export const BASIS_LABEL: Record<BasisType, string> = {
  pelamar: 'Total Pelamar BKN',
  submit: 'Sudah Submit BKN',
};

export const SKB_LABEL = {
  cat: 'Full CAT',
  mix: 'Campuran',
} as const;

export const DEFAULT_FILTERS: FilterState = {
  q: '',
  pend: '',
  inst: '',
  prov: '',
  kat: '',
  skb: '',
  status: '',
  onlyFav: false,
  sort: 'peluang',
  page: 1,
  size: 25,
};

export function fmtN(n: number): string {
  return nf.format(Math.round(n));
}

export function fmt1(n: number): string {
  return n.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function rp(n: number): string {
  return 'Rp ' + fmtN(n);
}

export function rtxt(x: number): string {
  return '1:' + (x >= 100 ? fmtN(x) : fmt1(x));
}

export function probTxt(prob: number): string {
  return fmt1(prob) + '%';
}

export function ratioTier(ratio: number): RatioTier {
  return ratio <= 10 ? 'g' : ratio <= 25 ? 'a' : 'r';
}

export function shortInst(n: string): string {
  if (n.includes('Kependudukan')) return 'Kemendukbangga / BKKBN';
  return n.length > 46 ? n.slice(0, 44) + '\u2026' : n;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export function parseIsoDay(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function todayDay(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function fmtDate(d: Date): string {
  return `${d.getDate()} ${ID_BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

export function fmtShortDay(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  const monthIdx = Number(m[2]) - 1;
  const day = Number(m[3]);
  return `${day} ${ID_BULAN[monthIdx] ?? m[2]}`;
}

export function isOlderSnapshotDate(updatedAt?: string, latestSnapshot?: string): boolean {
  if (!updatedAt || !latestSnapshot) return false;
  return updatedAt.slice(0, 10) < latestSnapshot.slice(0, 10);
}

export function mergeBknStats(dataset: CpnsDataset, bknStats: BknStatsFile | null): CpnsDataset {
  if (!bknStats || !bknStats.instansi || !bknStats.metadata) {
    const fallbackDate = dataset.meta.bkn?.snapshot?.slice(0, 10);
    return {
      ...dataset,
      instansiStats: dataset.instansiStats.map((s) => ({
        ...s,
        updatedAt: s.updatedAt ?? fallbackDate,
      })),
      bknHistory: dataset.bknHistory ?? [],
    };
  }

  const metaBkn = bknStats.metadata;
  const nas = metaBkn.nasional;
  const latestDate = metaBkn.tanggalSnapshot?.slice(0, 10);

  const instansiStats = dataset.instansiStats.map((s) => {
    const entry = bknStats.instansi[s.instansi];
    if (!entry) {
      return { ...s, updatedAt: s.updatedAt ?? latestDate };
    }
    const totalKebutuhanInstansi =
      entry.totalKebutuhanInstansi > 0 ? entry.totalKebutuhanInstansi : s.totalKebutuhanInstansi;
    const pelamarBkn = entry.pelamar;
    const submitBkn = entry.submit;
    return {
      ...s,
      pelamarBkn,
      submitBkn,
      totalKebutuhanInstansi,
      rasioInstansiPelamar: totalKebutuhanInstansi > 0 ? pelamarBkn / totalKebutuhanInstansi : 0,
      rasioInstansiSubmit: totalKebutuhanInstansi > 0 ? submitBkn / totalKebutuhanInstansi : 0,
      updatedAt: entry.updatedAt || latestDate,
    };
  });

  const rows = dataset.rows.map((r) => {
    const entry = bknStats.instansi[r.instansi];
    if (!entry) return r;
    const totalKebutuhanInstansi =
      entry.totalKebutuhanInstansi > 0 ? entry.totalKebutuhanInstansi : r.totalKebutuhanInstansi;
    const pelamarBkn = entry.pelamar;
    const submitBkn = entry.submit;
    return {
      ...r,
      totalKebutuhanInstansi,
      pelamarBkn,
      submitBkn,
      rasioInstansiPelamar: totalKebutuhanInstansi > 0 ? pelamarBkn / totalKebutuhanInstansi : 0,
      rasioInstansiSubmit: totalKebutuhanInstansi > 0 ? submitBkn / totalKebutuhanInstansi : 0,
    };
  });

  return {
    ...dataset,
    meta: {
      ...dataset.meta,
      bkn: {
        ...dataset.meta.bkn,
        sumber: metaBkn.sumber || dataset.meta.bkn?.sumber,
        snapshot: metaBkn.tanggalSnapshot || dataset.meta.bkn?.snapshot,
        labelTanggal: metaBkn.labelTanggal || dataset.meta.bkn?.labelTanggal,
        batasPendaftaran: metaBkn.batasPendaftaran || dataset.meta.bkn?.batasPendaftaran,
        catatan: metaBkn.catatan ?? dataset.meta.bkn?.catatan,
        nasional: nas
          ? {
              total_instansi_pusat: nas.totalInstansiPusat,
              total_pelamar: nas.totalPelamar,
              total_submit: nas.totalSubmit,
              belum_submit: nas.belumSubmit,
            }
          : dataset.meta.bkn?.nasional,
      },
    },
    instansiStats,
    rows,
    bknHistory: Array.isArray(bknStats.history) ? bknStats.history : [],
  };
}

export function fmtDateRange(startIso: string, endIso: string): string {
  const a = parseIsoDay(startIso);
  const b = parseIsoDay(endIso);
  const sameY = a.getFullYear() === b.getFullYear();
  const sameM = sameY && a.getMonth() === b.getMonth();
  if (sameM) return `${a.getDate()} – ${b.getDate()} ${ID_BULAN[b.getMonth()]} ${b.getFullYear()}`;
  if (sameY) return `${a.getDate()} ${ID_BULAN[a.getMonth()]} – ${b.getDate()} ${ID_BULAN[b.getMonth()]} ${b.getFullYear()}`;
  return `${a.getDate()} ${ID_BULAN[a.getMonth()]} ${a.getFullYear()} – ${b.getDate()} ${ID_BULAN[b.getMonth()]} ${b.getFullYear()}`;
}

export function schedStatus(startIso: string, endIso: string, ref: Date): 'done' | 'active' | 'upcoming' {
  const s = parseIsoDay(startIso);
  const e = parseIsoDay(endIso);
  if (ref > e) return 'done';
  if (ref < s) return 'upcoming';
  return 'active';
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

// ---------- Model perhitungan rasio & peluang ----------
function median(arr: number[]): number {
  if (!arr.length) return 1;
  const s = arr.slice().sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)] || 1;
}

export interface ModelStats {
  medK: number;
  medG: number;
  meanRaw: number;
  rawMap: Record<string, number>;
}

export function buildModelStats(rows: FormasiRow[]): ModelStats {
  const medK = median(rows.map((r) => r.kebutuhan));
  const medG = median(rows.map((r) => r.gajiMax || 1));
  const rawMap: Record<string, number> = {};
  let sum = 0;

  for (const r of rows) {
    const fq = clamp(Math.pow(medK / Math.max(1, r.kebutuhan), 0.2), 0.6, 1.8);
    const n = r.totalJurusanPesaing;
    const fj = n <= 1 ? 0.9 : n <= 2 ? 1.0 : n <= 5 ? 1.15 + (n - 3) * 0.05 : 1.5;
    const fg = clamp(Math.pow((r.gajiMax || medG) / medG, 0.5), 0.8, 1.3);
    const fl = r.zona === 'Jawa' ? 1.25 : r.zona === 'Luar Jawa' ? 0.85 : 1.0;
    const raw = fq * fj * fg * fl;
    rawMap[r.id] = raw;
    sum += raw;
  }

  return {
    medK,
    medG,
    meanRaw: rows.length ? sum / rows.length : 1,
    rawMap,
  };
}

export function annotateRows(
  rows: FormasiRow[],
  stats: ModelStats,
  basis: BasisType,
  actual: Record<string, number>,
): AnnotatedRow[] {
  return rows.map((r) => {
    const irRaw = basis === 'submit' ? r.rasioInstansiSubmit : r.rasioInstansiPelamar;
    const ir = irRaw > 0 ? irRaw : null;
    const p = actual[r.id];
    const raw = stats.rawMap[r.id] ?? 1;

    let c: CalcResult;
    if (p && p > 0) {
      const ratio = p / r.kebutuhan;
      c = {
        aktual: true,
        pelamar: p,
        ratio,
        prob: Math.min(100, (r.kebutuhan / p) * 100),
        inst: ir,
      };
    } else {
      const ra = Math.max(1, ((ir || 20) * raw) / stats.meanRaw);
      c = {
        aktual: false,
        ratio: ra,
        prob: Math.min(100, 100 / ra),
        inst: ir,
      };
    }

    return {
      ...r,
      _skb: getSkbProfile(r).tipe,
      _raw: raw,
      _c: c,
    };
  });
}

export function filterRows(
  rows: AnnotatedRow[],
  f: FilterState,
  fav: Record<string, 1>,
  skip?: 'inst' | 'prov' | 'skb',
): AnnotatedRow[] {
  const words = f.q.trim() ? f.q.trim().toLowerCase().split(/\s+/) : [];
  return rows.filter((r) => {
    if (skip !== 'inst' && f.inst && r.instansi !== f.inst) return false;
    if (skip !== 'prov' && f.prov && r.provinsi !== f.prov) return false;
    if (f.pend) {
      const two = r.pendidikan.includes(';');
      if (f.pend === 'KEDUANYA' ? !two : r.pendidikan !== f.pend) return false;
    }
    if (f.kat && r.kategori !== f.kat) return false;
    if (skip !== 'skb' && f.skb && r._skb !== f.skb) return false;
    if (f.status && (f.status === 'Aktual') !== r._c.aktual) return false;
    if (f.onlyFav && !fav[r.id]) return false;
    if (words.length) {
      const hay = `${r.instansi} ${r.jabatan} ${r.lokasi} ${r.provinsi} ${r.kabkota}`.toLowerCase();
      for (const w of words) {
        if (!hay.includes(w)) return false;
      }
    }
    return true;
  });
}

const COMPARATORS: Record<SortKey, (a: AnnotatedRow, b: AnnotatedRow) => number> = {
  peluang: (a, b) => b._c.prob - a._c.prob || b.kebutuhan - a.kebutuhan,
  rasio: (a, b) => a._c.ratio - b._c.ratio,
  kebutuhan: (a, b) => b.kebutuhan - a.kebutuhan,
  gaji: (a, b) => b.gajiMax - a.gajiMax,
  jurusan: (a, b) => a.totalJurusanPesaing - b.totalJurusanPesaing || b._c.prob - a._c.prob,
};

export function sortRows(rows: AnnotatedRow[], sort: SortKey): AnnotatedRow[] {
  return rows.slice().sort(COMPARATORS[sort]);
}

export function getTopPicks(rows: AnnotatedRow[], limit = 4): AnnotatedRow[] {
  const sorted = sortRows(rows, 'peluang');
  const out: AnnotatedRow[] = [];
  const used = new Set<string>();
  for (const r of sorted) {
    if (out.length >= limit) break;
    if (!used.has(r.instansi)) {
      used.add(r.instansi);
      out.push(r);
    }
  }
  for (const r of sorted) {
    if (out.length >= limit) break;
    if (!out.includes(r)) out.push(r);
  }
  return out;
}

export function formatSummaryText(r: AnnotatedRow, basis: BasisType): string {
  const c = r._c;
  const loc =
    r.provinsi === 'Wilayah tidak disebutkan'
      ? r.lokasi
      : r.provinsi + (r.kabkota ? `, ${r.kabkota}` : '');
  return [
    `${r.jabatan} - ${r.instansi}`,
    `Lokasi: ${loc}`,
    `Kursi: ${r.kebutuhan} | Jurusan pesaing: ${r.totalJurusanPesaing} (${r.kategori})`,
    `Gaji: ${rp(r.gajiMin)} - ${rp(r.gajiMax)}`,
    `Rasio (${c.aktual ? 'Aktual' : 'Estimasi ' + BASIS_LABEL[basis]}): ${rtxt(c.ratio)} | Peluang: ${probTxt(c.prob)}`,
    `Portal: ${r.linkSscasn}`,
  ].join('\n');
}

// ---------- Safe localStorage helpers ----------
export function lsGet<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function lsSet(key: string, val: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore quota / private browsing errors
  }
}

export function loadValidatedActual(validIds: Set<string>): Record<string, number> {
  const raw = lsGet<unknown>('cpns_actual', {});
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [id, val] of Object.entries(raw as Record<string, unknown>)) {
    const n = Number(val);
    if (validIds.has(id) && Number.isFinite(n) && n > 0 && n < 1e8) out[id] = n;
  }
  return out;
}

export function loadValidatedFav(validIds: Set<string>): Record<string, 1> {
  const raw = lsGet<unknown>('cpns_fav', {});
  const out: Record<string, 1> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [id, val] of Object.entries(raw as Record<string, unknown>)) {
    if (validIds.has(id) && val) out[id] = 1;
  }
  return out;
}

export function loadValidatedCmp(validIds: Set<string>): string[] {
  const raw = lsGet<unknown>('cpns_cmp', []);
  const out: string[] = [];
  const seen = new Set<string>();
  if (!Array.isArray(raw)) return out;
  for (const item of raw) {
    if (out.length >= 3) break;
    const id = String(item || '');
    if (validIds.has(id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

export function parseImportPayload(
  filename: string,
  text: string,
  validIds: Set<string>,
): { actual: Record<string, number>; favIds: string[]; applied: number; skipped: number } {
  const actual: Record<string, number> = {};
  const favIds: string[] = [];
  let applied = 0;
  let skipped = 0;

  if (/\.json$/i.test(filename) || /^\s*[\[{]/.test(text)) {
    const parsed = JSON.parse(text) as Record<string, unknown> | unknown[];
    const p = !Array.isArray(parsed) && parsed && 'pelamar' in parsed ? parsed.pelamar : parsed;
    if (Array.isArray(p)) {
      for (const o of p) {
        const rec = o as { id?: string; pelamar?: number };
        if (rec && rec.id && validIds.has(rec.id) && Number(rec.pelamar) > 0) {
          actual[rec.id] = Number(rec.pelamar);
          applied++;
        } else {
          skipped++;
        }
      }
    } else if (p && typeof p === 'object') {
      for (const [id, val] of Object.entries(p as Record<string, unknown>)) {
        if (validIds.has(id) && Number(val) > 0) {
          actual[id] = Number(val);
          applied++;
        } else if (id !== 'versi' && id !== 'diekspor' && id !== 'favorit' && typeof val !== 'object') {
          skipped++;
        }
      }
    }
    if (!Array.isArray(parsed) && parsed && Array.isArray(parsed.favorit)) {
      for (const id of parsed.favorit) {
        if (typeof id === 'string' && validIds.has(id)) favIds.push(id);
      }
    }
  } else {
    const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
    lines.forEach((rawLine, idx) => {
      const line = rawLine.trim();
      if (!line) return;
      const parts = line.split(/[,;\t]/).map((x) => x.trim().replace(/^"|"$/g, ''));
      if (idx === 0 && Number.isNaN(parseFloat(parts[1]))) return;
      const n = parseFloat(parts[1]);
      if (validIds.has(parts[0]) && Number.isFinite(n) && n > 0) {
        actual[parts[0]] = n;
        applied++;
      } else {
        skipped++;
      }
    });
  }

  return { actual, favIds, applied, skipped };
}
