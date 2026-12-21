import { m } from 'motion/react';
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Info,
  Layers,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { SCHED_ITEMS } from '../data/reference';
import {
  BASIS_LABEL,
  clamp,
  daysBetween,
  fmt1,
  fmtDate,
  fmtDateRange,
  fmtN,
  getTopPicks,
  parseIsoDay,
  probTxt,
  ratioTier,
  schedStatus,
  shortInst,
  todayDay,
} from '../lib/model';
import type { AnnotatedRow, BasisType, CpnsMeta, InstansiStat, MenuId, SkbType } from '../types';
import { KategoriPill, RatioBadge, SkbPill, TIER_TEXT } from '../components/Badges';

export function OverviewPage({
  rows,
  instansiStats,
  meta,
  basis,
  onOpenDetail,
  onNavigate,
  onJumpToSkb,
  onOpenFormula,
}: {
  rows: AnnotatedRow[];
  instansiStats: InstansiStat[];
  meta: CpnsMeta;
  basis: BasisType;
  onOpenDetail: (id: string) => void;
  onNavigate: (menu: MenuId) => void;
  onJumpToSkb: (skb: SkbType) => void;
  onOpenFormula: () => void;
}) {
  const totalSeats = rows.reduce((acc, r) => acc + r.kebutuhan, 0);
  const instCount = new Set(rows.map((r) => r.instansi)).size;
  const avgRatio = rows.length ? rows.reduce((acc, r) => acc + r._c.ratio, 0) / rows.length : 0;
  const avgProb = rows.length ? rows.reduce((acc, r) => acc + r._c.prob, 0) / rows.length : 0;
  const aktualCount = rows.filter((r) => r._c.aktual).length;
  const aktualPct = rows.length ? (aktualCount / rows.length) * 100 : 0;

  const topPicks = getTopPicks(rows, 4);

  let catCount = 0;
  let mixCount = 0;
  let catSeats = 0;
  let mixSeats = 0;
  for (const r of rows) {
    if (r._skb === 'cat') {
      catCount++;
      catSeats += r.kebutuhan;
    } else {
      mixCount++;
      mixSeats += r.kebutuhan;
    }
  }

  const ref = todayDay();
  const activeItems = SCHED_ITEMS.filter((x) => schedStatus(x.start, x.end, ref) === 'active');
  const nextItem = SCHED_ITEMS.find((x) => schedStatus(x.start, x.end, ref) === 'upcoming');
  const doneCount = SCHED_ITEMS.filter((x) => schedStatus(x.start, x.end, ref) === 'done').length;
  const overallStart = parseIsoDay(SCHED_ITEMS[0].start);
  const overallEnd = parseIsoDay(SCHED_ITEMS[SCHED_ITEMS.length - 1].end);
  const schedPct = clamp(
    (ref.getTime() - overallStart.getTime()) / Math.max(1, overallEnd.getTime() - overallStart.getTime()),
    0,
    1,
  );

  const bkn = meta.bkn;
  const nas = bkn?.nasional;

  const kpis = [
    { label: 'Total formasi', value: fmtN(rows.length), sub: 'Bidang Informatika' },
    { label: 'Total kursi TI', value: fmtN(totalSeats), sub: `${instCount} instansi pusat` },
    { label: 'Rata-rata rasio', value: rows.length ? `~1:${fmt1(avgRatio)}` : '-', sub: BASIS_LABEL[basis] },
    { label: 'Rata-rata peluang', value: rows.length ? `~${fmt1(avgProb)}%` : '-', sub: 'Estimasi indikatif' },
    {
      label: 'Berdata aktual',
      value: `${fmtN(aktualCount)}`,
      sub: `${fmt1(aktualPct)}% override manual`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Source Banner */}
      <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-r from-blue-50 via-indigo-50/60 to-white p-4 shadow-2xs dark:border-blue-900/60 dark:from-blue-950/60 dark:via-slate-900 dark:to-slate-900 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Info className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold text-slate-900 dark:text-white">
              <span>Statistik Pelamar BKN per {bkn?.labelTanggal || '11 Des 2026'}</span>
              <span className="rounded-full bg-white px-2 py-0.5 font-mono text-xs font-semibold text-blue-700 ring-1 ring-blue-200 dark:bg-blue-950/80 dark:text-blue-300 dark:ring-blue-800/80">
                {fmtN(nas?.total_pelamar || 0)} pelamar / {fmtN(nas?.total_submit || 0)} submit
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Pendaftaran dibuka s.d. <strong>{bkn?.batasPendaftaran || '27 Desember 2026'}</strong>{' '}
              <span className="inline-flex items-center rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/80 dark:text-amber-300">
                Diperpanjang
              </span>
              . Dashboard mencakup{' '}
              <strong>{instansiStats.length} instansi pusat</strong> dengan formasi Informatika. Basis aktif:{' '}
              <strong>{BASIS_LABEL[basis]}</strong>.{' '}
              <button
                type="button"
                onClick={onOpenFormula}
                className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 align-baseline text-[11px] font-semibold text-blue-700 ring-1 ring-blue-200/80 transition-colors hover:bg-blue-100/70 dark:bg-blue-950/70 dark:text-blue-300 dark:ring-blue-800/80 dark:hover:bg-blue-900/60"
              >
                <Info className="h-3 w-3" />
                Aktual vs Estimasi?
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <section aria-label="Ringkasan statistik" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map((item, idx) => (
          <m.div
            key={item.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</div>
            <div className="mt-1.5 font-mono text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {item.value}
            </div>
            <div className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">{item.sub}</div>
          </m.div>
        ))}
      </section>

      {/* Peluang Terbaik */}
      <section aria-label="Peluang terbaik">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              <Sparkles className="h-3.5 w-3.5" />
              Rekomendasi Cepat
            </div>
            <h3 className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
              4 Peluang Terbaik Lintas Instansi
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('formasi')}
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Lihat semua {fmtN(rows.length)} formasi
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {topPicks.map((r, idx) => {
            const tier = ratioTier(r._c.ratio);
            return (
              <m.button
                key={r.id}
                type="button"
                onClick={() => onOpenDetail(r.id)}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, delay: 0.08 + idx * 0.045, ease: [0.22, 1, 0.36, 1] }}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 text-left shadow-2xs transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      #{idx + 1} Peluang
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-blue-600 opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100 dark:text-blue-400">
                      Detail <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="mt-2.5 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400">
                    {r.jabatan}
                  </div>
                  <div className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                    {shortInst(r.instansi)}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {r.kebutuhan} kursi
                    </span>
                    <KategoriPill kategori={r.kategori} />
                    <SkbPill tipe={r._skb} />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <RatioBadge ratio={r._c.ratio} />
                  <span className={`font-mono text-base font-extrabold ${TIER_TEXT[tier]}`}>
                    {probTxt(r._c.prob)}
                  </span>
                </div>
              </m.button>
            );
          })}
        </div>
      </section>

      {/* Two Summary Widgets */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Status Jadwal Hari Ini */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
                  <CalendarClock className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Status Jadwal Hari Ini</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Per {fmtDate(ref)} · Surat Kepala BKN No. 7758/2026
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {doneCount}/{SCHED_ITEMS.length} selesai
              </span>
            </div>

            <div className="mt-4 space-y-2">
              {activeItems.length > 0 ? (
                activeItems.map((it) => {
                  const left = daysBetween(ref, parseIsoDay(it.end));
                  return (
                    <div
                      key={it.no}
                      className="flex items-center justify-between gap-3 rounded-xl bg-emerald-50/70 px-3.5 py-2.5 ring-1 ring-emerald-200/70 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-emerald-950 dark:text-emerald-200">
                          {it.nama}
                        </div>
                        <div className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80">
                          {fmtDateRange(it.start, it.end)}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-lg bg-white px-2 py-1 font-mono text-[11px] font-bold text-emerald-700 shadow-2xs dark:bg-emerald-950 dark:text-emerald-300 dark:ring-1 dark:ring-emerald-800">
                        {left === 0 ? 'Hari terakhir' : `Sisa ${left} hari`}
                      </span>
                    </div>
                  );
                })
              ) : nextItem ? (
                <div className="rounded-xl bg-blue-50/70 px-3.5 py-2.5 ring-1 ring-blue-200/70 dark:bg-blue-950/40 dark:ring-blue-800/60">
                  <div className="text-xs font-bold text-blue-950 dark:text-blue-200">
                    Berikutnya: {nextItem.nama}
                  </div>
                  <div className="mt-0.5 text-[11px] text-blue-800/80 dark:text-blue-300/80">
                    {fmtDateRange(nextItem.start, nextItem.end)} · Mulai {daysBetween(ref, parseIsoDay(nextItem.start))}{' '}
                    hari lagi
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Seluruh rangkaian jadwal telah selesai.
                </div>
              )}
            </div>

            <div className="mt-4">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full origin-left rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-transform duration-300"
                  style={{ transform: `scaleX(${Math.max(0.02, schedPct).toFixed(4)})` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>25 Nov 2026</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {Math.round(schedPct * 100)}% berjalan
                </span>
                <span>27 Jun 2027</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('jadwal')}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Buka Linimasa Lengkap (26 Tahap)
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>

        {/* Ringkasan Tipe SKB & Pintasan Peta */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400">
                <Layers className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Filter Cepat Tipe Tes SKB</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Pilih tipe SKB untuk langsung menyaring daftar formasi
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onJumpToSkb('cat')}
                className="group rounded-xl border border-sky-200/80 bg-sky-50/60 p-3.5 text-left transition-all hover:border-sky-300 hover:bg-sky-50 dark:border-sky-900/70 dark:bg-sky-950/35 dark:hover:border-sky-700 dark:hover:bg-sky-950/60"
              >
                <div className="flex items-center justify-between">
                  <SkbPill tipe="cat" />
                  <ArrowRight className="h-3.5 w-3.5 text-sky-600 transition-transform group-hover:translate-x-0.5 dark:text-sky-400" />
                </div>
                <div className="mt-2.5 font-mono text-xl font-extrabold text-slate-900 dark:text-white">
                  {fmtN(catCount)}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  formasi · <strong>{fmtN(catSeats)}</strong> kursi (100% CAT BKN)
                </div>
              </button>

              <button
                type="button"
                onClick={() => onJumpToSkb('mix')}
                className="group rounded-xl border border-violet-200/80 bg-violet-50/60 p-3.5 text-left transition-all hover:border-violet-300 hover:bg-violet-50 dark:border-violet-900/70 dark:bg-violet-950/35 dark:hover:border-violet-700 dark:hover:bg-violet-950/60"
              >
                <div className="flex items-center justify-between">
                  <SkbPill tipe="mix" />
                  <ArrowRight className="h-3.5 w-3.5 text-violet-600 transition-transform group-hover:translate-x-0.5 dark:text-violet-400" />
                </div>
                <div className="mt-2.5 font-mono text-xl font-extrabold text-slate-900 dark:text-white">
                  {fmtN(mixCount)}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  formasi · <strong>{fmtN(mixSeats)}</strong> kursi (CAT + Non-CAT)
                </div>
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onNavigate('instansi')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Building2 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              Peta 19 Instansi
            </button>
            <button
              type="button"
              onClick={() => onNavigate('bandingkan')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Bandingkan Formasi
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
