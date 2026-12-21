import { useMemo, useState } from 'react';
import { ArrowRight, Building2, CalendarDays, MapPin, PieChart, ShieldCheck, TrendingUp } from 'lucide-react';
import { SKB_PROFILES } from '../data/reference';
import {
  BASIS_LABEL,
  clamp,
  fmt1,
  fmtN,
  fmtShortDay,
  isOlderSnapshotDate,
  ratioTier,
  rtxt,
  shortInst,
} from '../lib/model';
import type { AnnotatedRow, BasisType, BknHistoryEntry, CpnsMeta, InstansiStat, InstSortKey } from '../types';
import { InstSkbPill, RatioBadge, SkbPill } from '../components/Badges';

const KCOL: Record<string, string> = {
  'Khusus TI': '#10b981',
  'Semi-Lintas': '#f59e0b',
  'Lintas Umum': '#f43f5e',
};
const KDESC: Record<string, string> = {
  'Khusus TI': '1–2 jurusan cocok',
  'Semi-Lintas': '3–5 jurusan cocok',
  'Lintas Umum': 'Lebih dari 5 jurusan',
};

const TIER_FILL = {
  g: 'bg-emerald-500 dark:bg-emerald-400',
  a: 'bg-amber-500 dark:bg-amber-400',
  r: 'bg-rose-500 dark:bg-rose-400',
};

export function InstansiPage({
  rows,
  instansiStats,
  meta,
  bknHistory,
  basis,
  selectedInst,
  selectedProv,
  selectedKat,
  onSelectInst,
  onSelectProv,
  onSelectKat,
}: {
  rows: AnnotatedRow[];
  instansiStats: InstansiStat[];
  meta: CpnsMeta;
  bknHistory: BknHistoryEntry[];
  basis: BasisType;
  selectedInst: string;
  selectedProv: string;
  selectedKat: string;
  onSelectInst: (inst: string) => void;
  onSelectProv: (prov: string) => void;
  onSelectKat: (kat: string) => void;
}) {
  const [isort, setIsort] = useState<InstSortKey>('longgar');
  const [showSkbMatrix, setShowSkbMatrix] = useState(false);
  const [trendTarget, setTrendTarget] = useState<string>('__nasional__');

  const latestBknDate = meta.bkn?.snapshot?.slice(0, 10);
  const hasTrend = bknHistory.length >= 2;

  const instDeltaMap = useMemo(() => {
    const out: Record<string, { delta: number; pct: number; cur: number; prev: number }> = {};
    if (bknHistory.length < 2) return out;
    const prevSnap = bknHistory[bknHistory.length - 2];
    const latestSnap = bknHistory[bknHistory.length - 1];
    for (const s of instansiStats) {
      const prevVal = prevSnap.instansi?.[s.instansi]?.[basis] ?? 0;
      const curVal = latestSnap.instansi?.[s.instansi]?.[basis] ?? 0;
      const delta = curVal - prevVal;
      const pct = prevVal > 0 ? (delta / prevVal) * 100 : 0;
      out[s.instansi] = { delta, pct, cur: curVal, prev: prevVal };
    }
    return out;
  }, [bknHistory, instansiStats, basis]);

  const topLonjakan = useMemo(() => {
    if (!hasTrend) return [];
    return Object.entries(instDeltaMap)
      .map(([instansi, info]) => ({ instansi, ...info }))
      .filter((x) => x.delta > 0)
      .sort((a, b) => b.delta - a.delta)
      .slice(0, 5);
  }, [hasTrend, instDeltaMap]);

  const trendSeries = useMemo(() => {
    return bknHistory.map((h) => {
      const value =
        trendTarget === '__nasional__'
          ? h.nasional[basis]
          : (h.instansi?.[trendTarget]?.[basis] ?? 0);
      return {
        tanggal: h.tanggal,
        label: h.label || fmtShortDay(h.tanggal),
        value,
      };
    });
  }, [bknHistory, trendTarget, basis]);

  const trendSummary = useMemo(() => {
    if (trendSeries.length < 2) return null;
    const prev = trendSeries[trendSeries.length - 2].value;
    const cur = trendSeries[trendSeries.length - 1].value;
    const delta = cur - prev;
    const pct = prev > 0 ? (delta / prev) * 100 : 0;
    return { cur, prev, delta, pct };
  }, [trendSeries]);

  const firstSnapLabel = useMemo(() => {
    if (bknHistory.length > 0) {
      const d = bknHistory[0].tanggal;
      const year = d.slice(0, 4);
      return `${fmtShortDay(d)} ${year}`;
    }
    return '11 Des 2026';
  }, [bknHistory]);

  const instSkbMap = useMemo(() => {
    const map: Record<string, { cat: number; mix: number }> = {};
    for (const r of rows) {
      const cur = map[r.instansi] || (map[r.instansi] = { cat: 0, mix: 0 });
      cur[r._skb]++;
    }
    return map;
  }, [rows]);

  const sortedInst = useMemo(() => {
    const key = basis === 'submit' ? 'rasioInstansiSubmit' : 'rasioInstansiPelamar';
    return instansiStats.slice().sort((a, b) => {
      if (isort === 'longgar') return a[key] - b[key];
      if (isort === 'ketat') return b[key] - a[key];
      if (isort === 'ti') return b.kebutuhanTI - a.kebutuhanTI;
      return b.pelamarBkn - a.pelamarBkn;
    });
  }, [instansiStats, basis, isort]);

  const maxInstRatio = useMemo(() => {
    const key = basis === 'submit' ? 'rasioInstansiSubmit' : 'rasioInstansiPelamar';
    return Math.max(1, ...sortedInst.map((s) => s[key]));
  }, [sortedInst, basis]);

  const topProv = useMemo(() => {
    const m: Record<string, { k: string; seats: number; sr: number; n: number }> = {};
    for (const r of rows) {
      if (r.provinsi === 'Wilayah tidak disebutkan' || r.provinsi === 'Perlu cek lokasi') continue;
      const o = m[r.provinsi] || (m[r.provinsi] = { k: r.provinsi, seats: 0, sr: 0, n: 0 });
      o.seats += r.kebutuhan;
      o.sr += r._c.ratio;
      o.n++;
    }
    return Object.values(m)
      .sort((a, b) => b.seats - a.seats)
      .slice(0, 10);
  }, [rows]);

  const maxProvSeats = topProv[0]?.seats || 1;

  const jurusanStats = useMemo(() => {
    const cats = ['Khusus TI', 'Semi-Lintas', 'Lintas Umum'] as const;
    const cnt: Record<string, number> = { 'Khusus TI': 0, 'Semi-Lintas': 0, 'Lintas Umum': 0 };
    const seat: Record<string, number> = { 'Khusus TI': 0, 'Semi-Lintas': 0, 'Lintas Umum': 0 };
    for (const r of rows) {
      if (cnt[r.kategori] !== undefined) {
        cnt[r.kategori]++;
        seat[r.kategori] += r.kebutuhan;
      }
    }
    return { cats, cnt, seat, total: rows.length };
  }, [rows]);

  const R = 56;
  const C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <div className="space-y-6">
      {/* Tren Pelamar Harian */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              <TrendingUp className="h-3.5 w-3.5" />
              Pemantauan Harian BKN
            </div>
            <h3 className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
              Tren Pelamar Harian
            </h3>
          </div>

          {hasTrend ? (
            <div className="flex items-center gap-2">
              <label htmlFor="trendTargetSelect" className="sr-only">
                Pilih cakupan grafik tren
              </label>
              <select
                id="trendTargetSelect"
                value={trendTarget}
                onChange={(e) => setTrendTarget(e.target.value)}
                className="max-w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="__nasional__">Nasional ({meta.bkn?.nasional?.total_instansi_pusat ?? 23} Instansi Pusat)</option>
                {instansiStats.map((s) => (
                  <option key={s.instansi} value={s.instansi}>
                    {shortInst(s.instansi)}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 ring-1 ring-blue-200/70 dark:bg-blue-950/70 dark:text-blue-300 dark:ring-blue-800/70">
              <CalendarDays className="h-3 w-3" />
              Snapshot Perdana
            </span>
          )}
        </div>

        {!hasTrend ? (
          <div className="mt-3 flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="text-xs font-semibold leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm">
                Snapshot perdana {firstSnapLabel} — grafik tren kenaikan harian otomatis aktif setelah pembaruan berikutnya.
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Basis aktif: <strong className="text-slate-700 dark:text-slate-200">{BASIS_LABEL[basis]}</strong> · Batas pendaftaran:{' '}
                <strong className="text-slate-700 dark:text-slate-200">{meta.bkn?.batasPendaftaran || '27 Desember 2026'}</strong>.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <div className="rounded-lg bg-white px-3 py-2 ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-700">
                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Pelamar Nasional</div>
                <div className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                  {fmtN(meta.bkn?.nasional?.total_pelamar || 0)}
                </div>
              </div>
              <div className="rounded-lg bg-white px-3 py-2 ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-700">
                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Sudah Submit</div>
                <div className="font-mono text-sm font-extrabold text-blue-700 dark:text-blue-400">
                  {fmtN(meta.bkn?.nasional?.total_submit || 0)}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {/* SVG Trend Chart */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/40 lg:col-span-2">
              {trendSummary && (
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {trendTarget === '__nasional__' ? 'Total Nasional' : shortInst(trendTarget)} · {BASIS_LABEL[basis]}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xl font-extrabold text-slate-900 dark:text-white">
                        {fmtN(trendSummary.cur)}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                          trendSummary.delta >= 0
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                        }`}
                      >
                        {trendSummary.delta >= 0 ? '+' : ''}
                        {fmtN(trendSummary.delta)} ({trendSummary.delta >= 0 ? '+' : ''}
                        {fmt1(trendSummary.pct)}%)
                      </span>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {trendSeries[0].label} – {trendSeries[trendSeries.length - 1].label} ({trendSeries.length} snapshot)
                  </div>
                </div>
              )}

              {(() => {
                const W = 560;
                const H = 180;
                const padL = 54;
                const padR = 18;
                const padT = 16;
                const padB = 28;
                const plotW = W - padL - padR;
                const plotH = H - padT - padB;
                const vals = trendSeries.map((p) => p.value);
                const minV = Math.min(...vals);
                const maxV = Math.max(...vals);
                const span = Math.max(1, maxV - minV);
                const yMin = Math.max(0, minV - span * 0.15);
                const yMax = maxV + span * 0.12;
                const ySpan = Math.max(1, yMax - yMin);

                const pts = trendSeries.map((p, idx) => {
                  const x =
                    padL + (trendSeries.length === 1 ? plotW / 2 : (idx / (trendSeries.length - 1)) * plotW);
                  const y = padT + plotH - ((p.value - yMin) / ySpan) * plotH;
                  return { ...p, x, y };
                });

                const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
                const areaD = `${lineD} L${pts[pts.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${pts[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`;
                const ticks = [yMin, yMin + ySpan / 2, yMax];

                return (
                  <svg
                    viewBox={`0 0 ${W} ${H}`}
                    className="h-auto w-full overflow-visible"
                    role="img"
                    aria-label="Grafik tren pelamar harian BKN"
                  >
                    <defs>
                      <linearGradient id="bknTrendFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>

                    {ticks.map((tv, i) => {
                      const ty = padT + plotH - ((tv - yMin) / ySpan) * plotH;
                      return (
                        <g key={i}>
                          <line
                            x1={padL}
                            y1={ty}
                            x2={W - padR}
                            y2={ty}
                            className="stroke-slate-200 dark:stroke-slate-700"
                            strokeDasharray="3 3"
                          />
                          <text
                            x={padL - 8}
                            y={ty + 3.5}
                            textAnchor="end"
                            className="fill-slate-400 font-mono text-[10px]"
                          >
                            {tv >= 1000000
                              ? `${(tv / 1000000).toFixed(1)}jt`
                              : tv >= 1000
                                ? `${Math.round(tv / 1000)}rb`
                                : fmtN(tv)}
                          </text>
                        </g>
                      );
                    })}

                    <path d={areaD} fill="url(#bknTrendFill)" />
                    <path d={lineD} fill="none" stroke="#3b82f6" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />

                    {pts.map((p) => (
                      <g key={p.tanggal}>
                        <circle cx={p.x} cy={p.y} r={4} className="fill-white dark:fill-slate-900" stroke="#3b82f6" strokeWidth={2.5} />
                        <text
                          x={p.x}
                          y={H - 8}
                          textAnchor="middle"
                          className="fill-slate-500 text-[10px] font-semibold dark:fill-slate-400"
                        >
                          {p.label}
                        </text>
                      </g>
                    ))}
                  </svg>
                );
              })()}
            </div>

            {/* Top Lonjakan Harian */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">Top Lonjakan Harian</div>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Kenaikan {basis === 'submit' ? 'submit' : 'pelamar'} terbesar sejak snapshot sebelumnya
              </p>
              <div className="mt-3 space-y-2">
                {topLonjakan.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">Belum ada perubahan angka pada snapshot terbaru.</p>
                ) : (
                  topLonjakan.map((item) => (
                    <button
                      key={item.instansi}
                      type="button"
                      onClick={() => setTrendTarget(item.instansi)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                        trendTarget === item.instansi
                          ? 'border-blue-300 bg-blue-50/80 dark:border-blue-600 dark:bg-blue-950/60'
                          : 'border-slate-200/80 bg-white hover:border-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-700'
                      }`}
                    >
                      <span className="truncate text-xs font-bold text-slate-800 dark:text-slate-200">
                        {shortInst(item.instansi)}
                      </span>
                      <span className="shrink-0 rounded-md bg-emerald-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                        +{fmtN(item.delta)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Peta Keketatan 19 Instansi */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              <Building2 className="h-3.5 w-3.5" />
              Peta Persaingan Nasional
            </div>
            <h3 className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
              Keketatan 19 Instansi Pusat
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Klik instansi mana saja untuk langsung melihat daftar formasinya di menu Jelajah Formasi.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Urutkan instansi">
            {(
              [
                { id: 'longgar', label: 'Terlonggar' },
                { id: 'ketat', label: 'Terketat' },
                { id: 'ti', label: 'Kuota TI' },
                { id: 'pelamar', label: 'Pelamar' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setIsort(opt.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  isort === opt.id
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Longgar (≤ 1:10)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Sedang (1:10 – 1:25)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Ketat (&gt; 1:25)
          </span>
        </div>

        {/* Bars */}
        <div className="mt-4 space-y-2">
          {sortedInst.map((s) => {
            const val = basis === 'submit' ? s.rasioInstansiSubmit : s.rasioInstansiPelamar;
            const tier = ratioTier(val);
            const scale = clamp(val / maxInstRatio, 0.02, 1);
            const skbCnt = instSkbMap[s.instansi] || { cat: 0, mix: 0 };
            const isSel = selectedInst === s.instansi;
            const isStale = isOlderSnapshotDate(s.updatedAt, latestBknDate);
            const deltaInfo = hasTrend ? instDeltaMap[s.instansi] : undefined;

            return (
              <button
                key={s.instansi}
                type="button"
                onClick={() => onSelectInst(s.instansi)}
                className={`group flex w-full flex-col gap-2 rounded-xl border p-3 text-left transition-all sm:flex-row sm:items-center sm:gap-4 ${
                  isSel
                    ? 'border-blue-400 bg-blue-50/70 ring-1 ring-blue-300 dark:border-blue-600 dark:bg-blue-950/50 dark:ring-blue-700'
                    : 'border-slate-100 bg-slate-50/60 hover:border-blue-200 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-blue-700 dark:hover:bg-slate-800/80'
                }`}
              >
                <div className="min-w-0 sm:w-[44%] sm:shrink-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate text-xs font-bold text-slate-900 group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400 sm:text-sm">
                      {shortInst(s.instansi)}
                    </span>
                    <InstSkbPill catCount={skbCnt.cat} mixCount={skbCnt.mix} />
                    {isStale && s.updatedAt && (
                      <span
                        title={`Data instansi ini terakhir diperbarui BKN pada ${s.updatedAt}`}
                        className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                      >
                        per {fmtShortDay(s.updatedAt)}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      {fmtN(basis === 'submit' ? s.submitBkn : s.pelamarBkn)}{' '}
                      {basis === 'submit' ? 'submit' : 'pelamar'}
                    </span>
                    {deltaInfo && deltaInfo.delta > 0 && (
                      <span className="rounded bg-emerald-50 px-1.5 py-0.2 font-mono text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800/70">
                        +{fmtN(deltaInfo.delta)}
                      </span>
                    )}
                    <span>
                      · {fmtN(s.totalKebutuhanInstansi)} kursi total ·{' '}
                      <strong className="text-slate-700 dark:text-slate-200">{fmtN(s.kebutuhanTI)} kursi TI</strong>
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 items-center gap-3">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                    <div
                      className={`h-full origin-left rounded-full transition-transform duration-300 ${TIER_FILL[tier]}`}
                      style={{ transform: `scaleX(${scale.toFixed(4)})` }}
                    />
                  </div>
                  <div className="flex w-20 shrink-0 items-center justify-end gap-1">
                    <RatioBadge ratio={val} />
                    <ArrowRight className="hidden h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600 dark:text-slate-500 dark:group-hover:text-blue-400 sm:block" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Top 10 Provinsi + Komposisi Jurusan */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Top 10 Provinsi */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">Top 10 Provinsi</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Kursi TI terbanyak · klik provinsi untuk memfilter formasi
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {topProv.map((p) => {
              const scale = clamp(p.seats / maxProvSeats, 0.04, 1);
              const isSel = selectedProv === p.k;
              return (
                <button
                  key={p.k}
                  type="button"
                  onClick={() => onSelectProv(p.k)}
                  className={`group flex w-full flex-col gap-1 rounded-xl p-2 text-left transition-colors ${
                    isSel
                      ? 'bg-blue-50 ring-1 ring-blue-200 dark:bg-blue-950/50 dark:ring-blue-800'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 group-hover:text-blue-700 dark:text-slate-200 dark:group-hover:text-blue-400">
                      {p.k}
                    </span>
                    <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                      <strong className="text-slate-900 dark:text-white">{fmtN(p.seats)}</strong> kursi · {p.n} formasi (~
                      {rtxt(p.sr / p.n)})
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full origin-left rounded-full bg-blue-600 transition-transform duration-300 dark:bg-blue-500"
                      style={{ transform: `scaleX(${scale.toFixed(4)})` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Komposisi Jurusan */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center gap-2">
              <PieChart className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">
                  Komposisi Jurusan Pesaing
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Klik kategori untuk menyaring formasi sesuai kekhususan TI
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
              <svg
                viewBox="0 0 160 160"
                className="h-44 w-44 shrink-0"
                role="img"
                aria-label="Diagram donat komposisi kategori jurusan"
              >
                {jurusanStats.total === 0 ? (
                  <circle r={R} cx={80} cy={80} fill="none" stroke="#334155" strokeWidth={24} />
                ) : (
                  jurusanStats.cats.map((cat) => {
                    const len = (jurusanStats.cnt[cat] / jurusanStats.total) * C;
                    const dashOffset = -offset;
                    offset += len;
                    return len > 0 ? (
                      <circle
                        key={cat}
                        r={R}
                        cx={80}
                        cy={80}
                        fill="none"
                        stroke={KCOL[cat]}
                        strokeWidth={24}
                        strokeDasharray={`${len} ${C - len}`}
                        strokeDashoffset={dashOffset}
                        transform="rotate(-90 80 80)"
                      />
                    ) : null;
                  })
                )}
                <text
                  x="80"
                  y="79"
                  textAnchor="middle"
                  className="fill-slate-900 font-mono text-2xl font-extrabold dark:fill-white"
                >
                  {fmtN(jurusanStats.total)}
                </text>
                <text
                  x="80"
                  y="98"
                  textAnchor="middle"
                  className="fill-slate-500 text-[11px] font-medium dark:fill-slate-400"
                >
                  formasi
                </text>
              </svg>

              <div className="w-full flex-1 space-y-2.5">
                {jurusanStats.cats.map((cat) => {
                  const cnt = jurusanStats.cnt[cat];
                  const pct = jurusanStats.total ? (cnt / jurusanStats.total) * 100 : 0;
                  const isSel = selectedKat === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onSelectKat(cat)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                        isSel
                          ? 'border-blue-400 bg-blue-50/70 dark:border-blue-600 dark:bg-blue-950/50'
                          : 'border-slate-200/80 bg-slate-50/60 hover:border-blue-200 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-blue-700 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <span
                        className="mt-1 h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: KCOL[cat] }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white">{cat}</span>
                          <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                            {fmt1(pct)}%
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {fmtN(cnt)} formasi · {fmtN(jurusanStats.seat[cat])} kursi · {KDESC[cat]}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Ringkasan Matriks SKB 19 Instansi */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-violet-600 dark:text-violet-400" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">
                Matriks Tipe SKB 19 Instansi
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Perbandingan cepat instansi Full CAT BKN vs SKB Campuran (wawancara, psikotes, praktik, kesehatan)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowSkbMatrix((v) => !v)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {showSkbMatrix ? 'Sembunyikan matriks' : 'Tampilkan matriks 19 instansi'}
          </button>
        </div>

        {showSkbMatrix && (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(SKB_PROFILES).map(([inst, prof]) => (
              <div
                key={inst}
                className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">{shortInst(inst)}</span>
                    <SkbPill tipe={prof.tipe} />
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-slate-600 dark:text-slate-400">{prof.label}</p>
                  <ul className="mt-2 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                    {prof.items.map((it) => (
                      <li key={it.nama} className="flex items-baseline justify-between gap-2">
                        <span className="truncate">{it.nama}</span>
                        <span className="shrink-0 font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {it.bobot}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectInst(inst)}
                  className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  Lihat formasi instansi ini <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
