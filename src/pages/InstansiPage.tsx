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
import { Segmented } from '../components/CorbelPrimitives';

const KCOL: Record<string, string> = {
  'Khusus TI': 'var(--cb-c2)',
  'Semi-Lintas': 'var(--cb-c3)',
  'Lintas Umum': 'var(--cb-c4)',
};
const KDESC: Record<string, string> = {
  'Khusus TI': '1–2 jurusan cocok',
  'Semi-Lintas': '3–5 jurusan cocok',
  'Lintas Umum': 'Lebih dari 5 jurusan',
};

const TIER_FILL = {
  g: 'bg-[var(--cb-up)]',
  a: 'bg-[var(--cb-warn)]',
  r: 'bg-[var(--cb-down)]',
};

const INST_SORT_ITEMS: { id: InstSortKey; label: string }[] = [
  { id: 'longgar', label: 'Terlonggar' },
  { id: 'ketat', label: 'Terketat' },
  { id: 'ti', label: 'Kuota TI' },
  { id: 'pelamar', label: 'Pelamar' },
];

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
      <section className="cb-pane p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--cb-primary)]">
              <TrendingUp className="h-3.5 w-3.5" />
              Pemantauan Harian BKN
            </div>
            <h3 className="mt-0.5 text-base font-extrabold text-[var(--cb-text)] sm:text-lg">
              Tren Pelamar Harian
            </h3>
          </div>

          {hasTrend ? (
            <div className="w-full min-w-0 sm:w-auto">
              <label htmlFor="trendTargetSelect" className="sr-only">
                Pilih cakupan grafik tren
              </label>
              <select
                id="trendTargetSelect"
                value={trendTarget}
                onChange={(e) => setTrendTarget(e.target.value)}
                className="cb-input !h-9 w-full max-w-full font-semibold !text-xs sm:!w-auto"
              >
                <option value="__nasional__">
                  Nasional ({meta.bkn?.nasional?.total_instansi_pusat ?? 23} Instansi Pusat)
                </option>
                {instansiStats.map((s) => (
                  <option key={s.instansi} value={s.instansi}>
                    {shortInst(s.instansi)}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cb-primary-soft)] px-3 py-1 text-[11px] font-bold text-[var(--cb-primary-ink)]">
              <CalendarDays className="h-3 w-3" />
              Snapshot Perdana
            </span>
          )}
        </div>

        {!hasTrend ? (
          <div className="cb-subcard mt-3.5 flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="text-xs font-semibold leading-relaxed text-[var(--cb-text)] sm:text-sm">
                Snapshot perdana {firstSnapLabel} — grafik tren kenaikan harian otomatis aktif setelah pembaruan berikutnya.
              </p>
              <p className="mt-1 text-[11px] text-[var(--cb-muted)]">
                Basis aktif: <strong className="text-[var(--cb-text)]">{BASIS_LABEL[basis]}</strong> · Batas pendaftaran:{' '}
                <strong className="text-[var(--cb-text)]">{meta.bkn?.batasPendaftaran || '27 Desember 2026'}</strong>.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <div className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-float)] px-3 py-2">
                <div className="text-[10px] font-medium text-[var(--cb-faint)]">Pelamar Nasional</div>
                <div className="font-mono text-sm font-extrabold tabular-nums text-[var(--cb-text)]">
                  {fmtN(meta.bkn?.nasional?.total_pelamar || 0)}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-float)] px-3 py-2">
                <div className="text-[10px] font-medium text-[var(--cb-faint)]">Sudah Submit</div>
                <div className="font-mono text-sm font-extrabold tabular-nums text-[var(--cb-primary-ink)]">
                  {fmtN(meta.bkn?.nasional?.total_submit || 0)}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid min-w-0 gap-4 lg:grid-cols-3">
            {/* SVG Trend Chart */}
            <div className="cb-subcard min-w-0 overflow-hidden p-4 lg:col-span-2">
              {trendSummary && (
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium text-[var(--cb-muted)]">
                      {trendTarget === '__nasional__' ? 'Total Nasional' : shortInst(trendTarget)} · {BASIS_LABEL[basis]}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xl font-extrabold tabular-nums text-[var(--cb-text)]">
                        {fmtN(trendSummary.cur)}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                          trendSummary.delta >= 0
                            ? 'bg-[var(--cb-up-soft)] text-[var(--cb-up)]'
                            : 'bg-[var(--cb-down-soft)] text-[var(--cb-down)]'
                        }`}
                      >
                        {trendSummary.delta >= 0 ? '+' : ''}
                        {fmtN(trendSummary.delta)} ({trendSummary.delta >= 0 ? '+' : ''}
                        {fmt1(trendSummary.pct)}%)
                      </span>
                    </div>
                  </div>
                  <div className="text-[11px] text-[var(--cb-faint)]">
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
                        <stop offset="0%" style={{ stopColor: 'var(--cb-primary)', stopOpacity: 0.28 }} />
                        <stop offset="100%" style={{ stopColor: 'var(--cb-primary)', stopOpacity: 0.01 }} />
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
                            style={{ stroke: 'var(--cb-line-2)' }}
                            strokeDasharray="3 3"
                          />
                          <text
                            x={padL - 8}
                            y={ty + 3.5}
                            textAnchor="end"
                            style={{ fill: 'var(--cb-faint)' }}
                            className="font-mono text-[10px]"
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
                    <path
                      d={lineD}
                      fill="none"
                      style={{ stroke: 'var(--cb-primary)' }}
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {pts.map((p) => (
                      <g key={p.tanggal}>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={4}
                          style={{ fill: 'var(--cb-float)', stroke: 'var(--cb-primary)' }}
                          strokeWidth={2.5}
                        />
                        <text
                          x={p.x}
                          y={H - 8}
                          textAnchor="middle"
                          style={{ fill: 'var(--cb-muted)' }}
                          className="text-[10px] font-semibold"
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
            <div className="cb-subcard p-4">
              <div className="text-xs font-extrabold text-[var(--cb-text)]">Top Lonjakan Harian</div>
              <p className="mt-0.5 text-[11px] text-[var(--cb-muted)]">
                Kenaikan {basis === 'submit' ? 'submit' : 'pelamar'} terbesar sejak snapshot sebelumnya
              </p>
              <div className="mt-3 space-y-2">
                {topLonjakan.length === 0 ? (
                  <p className="text-xs text-[var(--cb-muted)]">Belum ada perubahan angka pada snapshot terbaru.</p>
                ) : (
                  topLonjakan.map((item) => (
                    <button
                      key={item.instansi}
                      type="button"
                      onClick={() => setTrendTarget(item.instansi)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-all ${
                        trendTarget === item.instansi
                          ? 'bg-[var(--cb-primary-soft)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-primary)_32%,transparent)]'
                          : 'bg-[var(--cb-float)] shadow-[inset_0_0_0_1px_var(--cb-line)] hover:bg-[var(--cb-glass-3)]'
                      }`}
                    >
                      <span className="truncate text-xs font-bold text-[var(--cb-text)]">
                        {shortInst(item.instansi)}
                      </span>
                      <span className="shrink-0 rounded-full bg-[var(--cb-up-soft)] px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-[var(--cb-up)]">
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
      <section className="cb-pane p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--cb-primary)]">
              <Building2 className="h-3.5 w-3.5" />
              Peta Persaingan Nasional
            </div>
            <h3 className="mt-0.5 text-base font-extrabold text-[var(--cb-text)] sm:text-lg">
              Keketatan 19 Instansi Pusat
            </h3>
            <p className="mt-0.5 text-xs text-[var(--cb-muted)]">
              Klik instansi mana saja untuk langsung melihat daftar formasinya di menu Jelajah Formasi.
            </p>
          </div>

          <div className="max-w-full overflow-x-auto">
            <Segmented
              items={INST_SORT_ITEMS}
              value={isort}
              onChange={setIsort}
              label="Urutkan instansi"
              small
            />
          </div>
        </div>

        {/* Legend */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-[var(--cb-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-[var(--cb-up)]" /> Longgar (≤ 1:10)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-[var(--cb-warn)]" /> Sedang (1:10 – 1:25)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-[var(--cb-down)]" /> Ketat (&gt; 1:25)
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
                className={`group flex w-full flex-col gap-2 rounded-2xl p-3 text-left transition-all sm:flex-row sm:items-center sm:gap-4 ${
                  isSel
                    ? 'bg-[var(--cb-primary-soft)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-primary)_35%,transparent)]'
                    : 'bg-[var(--cb-glass-2)] shadow-[inset_0_0_0_1px_var(--cb-line)] hover:bg-[var(--cb-glass-3)]'
                }`}
              >
                <div className="min-w-0 sm:w-[44%] sm:shrink-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate text-xs font-bold text-[var(--cb-text)] group-hover:text-[var(--cb-primary-ink)] sm:text-sm">
                      {shortInst(s.instansi)}
                    </span>
                    <InstSkbPill catCount={skbCnt.cat} mixCount={skbCnt.mix} />
                    {isStale && s.updatedAt && (
                      <span
                        title={`Data instansi ini terakhir diperbarui BKN pada ${s.updatedAt}`}
                        className="rounded-full bg-[var(--cb-warn-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--cb-warn)]"
                      >
                        per {fmtShortDay(s.updatedAt)}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[var(--cb-muted)]">
                    <span className="tabular-nums">
                      {fmtN(basis === 'submit' ? s.submitBkn : s.pelamarBkn)}{' '}
                      {basis === 'submit' ? 'submit' : 'pelamar'}
                    </span>
                    {deltaInfo && deltaInfo.delta > 0 && (
                      <span className="rounded-full bg-[var(--cb-up-soft)] px-1.5 py-0.2 font-mono text-[10px] font-bold tabular-nums text-[var(--cb-up)]">
                        +{fmtN(deltaInfo.delta)}
                      </span>
                    )}
                    <span>
                      · {fmtN(s.totalKebutuhanInstansi)} kursi total ·{' '}
                      <strong className="text-[var(--cb-text)]">{fmtN(s.kebutuhanTI)} kursi TI</strong>
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 items-center gap-3">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--cb-well)]">
                    <div
                      className={`h-full origin-left rounded-full transition-transform duration-300 ${TIER_FILL[tier]}`}
                      style={{ transform: `scaleX(${scale.toFixed(4)})` }}
                    />
                  </div>
                  <div className="flex w-20 shrink-0 items-center justify-end gap-1">
                    <RatioBadge ratio={val} />
                    <ArrowRight className="hidden h-3.5 w-3.5 text-[var(--cb-faint)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--cb-primary)] sm:block" />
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
        <section className="cb-pane p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--cb-primary-soft)] text-[var(--cb-primary-ink)]">
              <MapPin className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--cb-text)] sm:text-base">Top 10 Provinsi</h3>
              <p className="text-[11px] text-[var(--cb-muted)]">
                Kursi TI terbanyak · klik provinsi untuk memfilter formasi
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {topProv.map((p) => {
              const scale = clamp(p.seats / maxProvSeats, 0.04, 1);
              const isSel = selectedProv === p.k;
              return (
                <button
                  key={p.k}
                  type="button"
                  onClick={() => onSelectProv(p.k)}
                  className={`group flex w-full flex-col gap-1.5 rounded-xl p-2.5 text-left transition-colors ${
                    isSel
                      ? 'bg-[var(--cb-primary-soft)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-primary)_30%,transparent)]'
                      : 'hover:bg-[var(--cb-surface-2)]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--cb-text)] group-hover:text-[var(--cb-primary-ink)]">
                      {p.k}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[var(--cb-muted)]">
                      <strong className="text-[var(--cb-text)]">{fmtN(p.seats)}</strong> kursi · {p.n} formasi (~
                      {rtxt(p.sr / p.n)})
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--cb-well)]">
                    <div
                      className="h-full origin-left rounded-full bg-[var(--cb-primary)] transition-transform duration-300"
                      style={{ transform: `scaleX(${scale.toFixed(4)})` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Komposisi Jurusan */}
        <section className="cb-pane flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--cb-up-soft)] text-[var(--cb-up)]">
                <PieChart className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-[var(--cb-text)] sm:text-base">
                  Komposisi Jurusan Pesaing
                </h3>
                <p className="text-[11px] text-[var(--cb-muted)]">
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
                  <circle r={R} cx={80} cy={80} fill="none" style={{ stroke: 'var(--cb-well)' }} strokeWidth={24} />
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
                        style={{ stroke: KCOL[cat] }}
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
                  style={{ fill: 'var(--cb-text)' }}
                  className="font-mono text-2xl font-extrabold"
                >
                  {fmtN(jurusanStats.total)}
                </text>
                <text
                  x="80"
                  y="98"
                  textAnchor="middle"
                  style={{ fill: 'var(--cb-muted)' }}
                  className="text-[11px] font-medium"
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
                      className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left transition-all ${
                        isSel
                          ? 'bg-[var(--cb-primary-soft)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-primary)_35%,transparent)]'
                          : 'bg-[var(--cb-glass-2)] shadow-[inset_0_0_0_1px_var(--cb-line)] hover:bg-[var(--cb-glass-3)]'
                      }`}
                    >
                      <span
                        className="mt-1 h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: KCOL[cat] }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[var(--cb-text)]">{cat}</span>
                          <span className="font-mono text-xs font-bold tabular-nums text-[var(--cb-muted)]">
                            {fmt1(pct)}%
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-[var(--cb-muted)]">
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
      <section className="cb-pane p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--cb-mix-soft)] text-[var(--cb-mix)]">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--cb-text)] sm:text-base">
                Matriks Tipe SKB 19 Instansi
              </h3>
              <p className="text-[11px] text-[var(--cb-muted)]">
                Perbandingan cepat instansi Full CAT BKN vs SKB Campuran (wawancara, psikotes, praktik, kesehatan)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowSkbMatrix((v) => !v)}
            className="cb-btn cb-btn-sm"
          >
            {showSkbMatrix ? 'Sembunyikan matriks' : 'Tampilkan matriks 19 instansi'}
          </button>
        </div>

        {showSkbMatrix && (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(SKB_PROFILES).map(([inst, prof]) => (
              <div key={inst} className="cb-subcard flex flex-col justify-between p-3.5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-extrabold text-[var(--cb-text)]">{shortInst(inst)}</span>
                    <SkbPill tipe={prof.tipe} />
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-[var(--cb-muted)]">{prof.label}</p>
                  <ul className="mt-2 space-y-1 text-[11px] text-[var(--cb-muted)]">
                    {prof.items.map((it) => (
                      <li key={it.nama} className="flex items-baseline justify-between gap-2">
                        <span className="truncate">{it.nama}</span>
                        <span className="shrink-0 font-mono font-semibold text-[var(--cb-text)]">
                          {it.bobot}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectInst(inst)}
                  className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[var(--cb-primary-ink)] transition-opacity hover:opacity-80"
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
