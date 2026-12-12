import { useMemo, useState } from 'react';
import { ArrowRight, Building2, MapPin, PieChart, ShieldCheck } from 'lucide-react';
import { SKB_PROFILES } from '../data/reference';
import { clamp, fmt1, fmtN, ratioTier, rtxt, shortInst } from '../lib/model';
import type { AnnotatedRow, BasisType, InstansiStat, InstSortKey } from '../types';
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
  g: 'bg-emerald-500',
  a: 'bg-amber-500',
  r: 'bg-rose-500',
};

export function InstansiPage({
  rows,
  instansiStats,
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
      {/* Peta Keketatan 19 Instansi */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <Building2 className="h-3.5 w-3.5" />
              Peta Persaingan Nasional
            </div>
            <h3 className="mt-0.5 text-base font-extrabold text-slate-900 sm:text-lg">
              Keketatan 19 Instansi Pusat
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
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
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-slate-600">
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

            return (
              <button
                key={s.instansi}
                type="button"
                onClick={() => onSelectInst(s.instansi)}
                className={`group flex w-full flex-col gap-2 rounded-xl border p-3 text-left transition-all sm:flex-row sm:items-center sm:gap-4 ${
                  isSel
                    ? 'border-blue-400 bg-blue-50/70 ring-1 ring-blue-300'
                    : 'border-slate-100 bg-slate-50/60 hover:border-blue-200 hover:bg-white'
                }`}
              >
                <div className="min-w-0 sm:w-[44%] sm:shrink-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate text-xs font-bold text-slate-900 group-hover:text-blue-700 sm:text-sm">
                      {shortInst(s.instansi)}
                    </span>
                    <InstSkbPill catCount={skbCnt.cat} mixCount={skbCnt.mix} />
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    {fmtN(basis === 'submit' ? s.submitBkn : s.pelamarBkn)}{' '}
                    {basis === 'submit' ? 'submit' : 'pelamar'} · {fmtN(s.totalKebutuhanInstansi)} kursi total ·{' '}
                    <strong className="text-slate-700">{fmtN(s.kebutuhanTI)} kursi TI</strong>
                  </div>
                </div>

                <div className="flex flex-1 items-center gap-3">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className={`h-full origin-left rounded-full transition-transform duration-300 ${TIER_FILL[tier]}`}
                      style={{ transform: `scaleX(${scale.toFixed(4)})` }}
                    />
                  </div>
                  <div className="flex w-20 shrink-0 items-center justify-end gap-1">
                    <RatioBadge ratio={val} />
                    <ArrowRight className="hidden h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600 sm:block" />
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
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-blue-600" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">Top 10 Provinsi</h3>
              <p className="text-[11px] text-slate-500">Kursi TI terbanyak · klik provinsi untuk memfilter formasi</p>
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
                    isSel ? 'bg-blue-50 ring-1 ring-blue-200' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 group-hover:text-blue-700">{p.k}</span>
                    <span className="font-mono text-[11px] text-slate-600">
                      <strong className="text-slate-900">{fmtN(p.seats)}</strong> kursi · {p.n} formasi (~
                      {rtxt(p.sr / p.n)})
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full origin-left rounded-full bg-blue-600 transition-transform duration-300"
                      style={{ transform: `scaleX(${scale.toFixed(4)})` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Komposisi Jurusan */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div>
            <div className="flex items-center gap-2">
              <PieChart className="h-4 w-4 text-emerald-600" />
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">Komposisi Jurusan Pesaing</h3>
                <p className="text-[11px] text-slate-500">Klik kategori untuk menyaring formasi sesuai kekhususan TI</p>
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
                  <circle r={R} cx={80} cy={80} fill="none" stroke="#e2e8f0" strokeWidth={24} />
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
                <text x="80" y="79" textAnchor="middle" className="fill-slate-900 font-mono text-2xl font-extrabold">
                  {fmtN(jurusanStats.total)}
                </text>
                <text x="80" y="98" textAnchor="middle" className="fill-slate-500 text-[11px] font-medium">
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
                          ? 'border-blue-400 bg-blue-50/70'
                          : 'border-slate-200/80 bg-slate-50/60 hover:border-blue-200 hover:bg-white'
                      }`}
                    >
                      <span
                        className="mt-1 h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: KCOL[cat] }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900">{cat}</span>
                          <span className="font-mono text-xs font-bold text-slate-700">{fmt1(pct)}%</span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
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
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-violet-600" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
                Matriks Tipe SKB 19 Instansi
              </h3>
              <p className="text-[11px] text-slate-500">
                Perbandingan cepat instansi Full CAT BKN vs SKB Campuran (wawancara, psikotes, praktik, kesehatan)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowSkbMatrix((v) => !v)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100"
          >
            {showSkbMatrix ? 'Sembunyikan matriks' : 'Tampilkan matriks 19 instansi'}
          </button>
        </div>

        {showSkbMatrix && (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(SKB_PROFILES).map(([inst, prof]) => (
              <div
                key={inst}
                className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900">{shortInst(inst)}</span>
                    <SkbPill tipe={prof.tipe} />
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-slate-600">{prof.label}</p>
                  <ul className="mt-2 space-y-1 text-[11px] text-slate-600">
                    {prof.items.map((it) => (
                      <li key={it.nama} className="flex items-baseline justify-between gap-2">
                        <span className="truncate">{it.nama}</span>
                        <span className="shrink-0 font-mono font-semibold text-slate-800">{it.bobot}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectInst(inst)}
                  className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700"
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
