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
import { Count } from '../components/CorbelPrimitives';

type TileTone = 'sky' | 'sage' | 'linen' | 'seafoam' | 'slate';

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

  const kpis: {
    label: string;
    tone: TileTone;
    numValue: number;
    hasValue: boolean;
    format: (n: number) => string;
    sub: string;
  }[] = [
    {
      label: 'Total formasi',
      tone: 'sky',
      numValue: rows.length,
      hasValue: true,
      format: (n) => fmtN(Math.round(n)),
      sub: 'Bidang Informatika',
    },
    {
      label: 'Total kursi TI',
      tone: 'sage',
      numValue: totalSeats,
      hasValue: true,
      format: (n) => fmtN(Math.round(n)),
      sub: `${instCount} instansi pusat`,
    },
    {
      label: 'Rata-rata rasio',
      tone: 'linen',
      numValue: avgRatio,
      hasValue: rows.length > 0,
      format: (n) => `~1:${fmt1(n)}`,
      sub: BASIS_LABEL[basis],
    },
    {
      label: 'Rata-rata peluang',
      tone: 'seafoam',
      numValue: avgProb,
      hasValue: rows.length > 0,
      format: (n) => `~${fmt1(n)}%`,
      sub: 'Estimasi indikatif',
    },
    {
      label: 'Berdata aktual',
      tone: 'slate',
      numValue: aktualCount,
      hasValue: true,
      format: (n) => fmtN(Math.round(n)),
      sub: `${fmt1(aktualPct)}% override manual`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Corbel Callout Hero Banner (Deep Calm Ocean) */}
      <section className="cb-callout p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/14 text-[#F3F7F8] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)]">
            <Info className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm font-bold text-[#F3F7F8] sm:text-[15px]">
              <span>Statistik Pelamar BKN per {bkn?.labelTanggal || '11 Des 2026'}</span>
              <span className="rounded-full bg-white/14 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#E8F4FA] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)]">
                {fmtN(nas?.total_pelamar || 0)} pelamar / {fmtN(nas?.total_submit || 0)} submit
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#D8E7EF] sm:text-[13px]">
              Pendaftaran dibuka s.d. <strong className="text-white">{bkn?.batasPendaftaran || '27 Desember 2026'}</strong>{' '}
              <span className="inline-flex items-center rounded-full bg-[#EFE7CB]/22 px-2 py-0.5 text-[10px] font-bold text-[#F7E8B6] ring-1 ring-[#F7E8B6]/30">
                Diperpanjang
              </span>
              . Dashboard mencakup <strong className="text-white">{instansiStats.length} instansi pusat</strong> dengan
              formasi Informatika. Basis aktif: <strong className="text-white">{BASIS_LABEL[basis]}</strong>.{' '}
              <button
                type="button"
                onClick={onOpenFormula}
                className="ml-0.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 align-baseline text-[11px] font-semibold text-[#F3F7F8] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22)] transition-colors hover:bg-white/24"
              >
                <Info className="h-3 w-3" />
                Aktual vs Estimasi?
              </button>
            </p>
          </div>
        </div>
      </section>

      {/* Corbel Soft Pastel / Tinted Glass KPI Tiles */}
      <section aria-label="Ringkasan statistik" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map((item, idx) => (
          <m.article
            key={item.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.32, delay: idx * 0.045, ease: [0.22, 1, 0.36, 1] }}
            className={`cb-tile cb-tile-${item.tone} flex flex-col justify-between p-4 sm:px-5 sm:py-4`}
          >
            <div className="text-xs font-semibold text-[var(--cb-muted)]">{item.label}</div>
            <div className="mt-2 font-mono text-2xl font-extrabold tracking-tight tabular-nums text-[var(--cb-text)] sm:text-[26px]">
              {item.hasValue ? (
                <Count value={item.numValue} format={item.format} duration={0.85} delay={0.08 + idx * 0.04} />
              ) : (
                '-'
              )}
            </div>
            <div className="mt-2 truncate border-t border-dashed border-[var(--cb-line-2)] pt-2 text-[11px] font-medium text-[var(--cb-muted)]">
              {item.sub}
            </div>
          </m.article>
        ))}
      </section>

      {/* Peluang Terbaik */}
      <section aria-label="Peluang terbaik">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--cb-primary)]">
              <Sparkles className="h-3.5 w-3.5" />
              Rekomendasi Cepat
            </div>
            <h3 className="mt-0.5 text-base font-extrabold text-[var(--cb-text)] sm:text-lg">
              4 Peluang Terbaik Lintas Instansi
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('formasi')}
            className="cb-btn cb-btn-sm"
          >
            Lihat semua {fmtN(rows.length)} formasi
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {topPicks.map((r, idx) => {
            const tier = ratioTier(r._c.ratio);
            return (
              <m.button
                key={r.id}
                type="button"
                onClick={() => onOpenDetail(r.id)}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -3, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}
                transition={{ duration: 0.28, delay: 0.06 + idx * 0.045, ease: [0.22, 1, 0.36, 1] }}
                className="cb-pane group flex flex-col justify-between p-4 text-left transition-shadow hover:shadow-[inset_0_0_0_1px_var(--cb-rim),var(--cb-shadow-lift)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--cb-well)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--cb-muted)]">
                      #{idx + 1} Peluang
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--cb-primary-ink)] opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100">
                      Detail <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="mt-2.5 line-clamp-2 text-sm font-bold leading-snug text-[var(--cb-text)] group-hover:text-[var(--cb-primary-ink)]">
                    {r.jabatan}
                  </div>
                  <div className="mt-1 truncate text-xs text-[var(--cb-muted)]">
                    {shortInst(r.instansi)}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[var(--cb-well)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--cb-text)]">
                      {r.kebutuhan} kursi
                    </span>
                    <KategoriPill kategori={r.kategori} />
                    <SkbPill tipe={r._skb} />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--cb-line)] pt-3">
                  <RatioBadge ratio={r._c.ratio} />
                  <span className={`font-mono text-base font-extrabold tabular-nums ${TIER_TEXT[tier]}`}>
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
        <section className="cb-pane flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--cb-up-soft)] text-[var(--cb-up)]">
                  <CalendarClock className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-[var(--cb-text)]">Status Jadwal Hari Ini</h3>
                  <p className="text-[11px] text-[var(--cb-muted)]">
                    Per {fmtDate(ref)} · Surat Kepala BKN No. 7758/2026
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--cb-well)] px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-[var(--cb-muted)]">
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
                      className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--cb-up-soft)] px-3.5 py-2.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-up)_18%,transparent)]"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-[var(--cb-text)]">
                          {it.nama}
                        </div>
                        <div className="text-[11px] text-[var(--cb-muted)]">
                          {fmtDateRange(it.start, it.end)}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--cb-glass-3)] px-2.5 py-1 font-mono text-[11px] font-bold tabular-nums text-[var(--cb-up)] shadow-[inset_0_0_0_1px_var(--cb-line)]">
                        {left === 0 ? 'Hari terakhir' : `Sisa ${left} hari`}
                      </span>
                    </div>
                  );
                })
              ) : nextItem ? (
                <div className="rounded-2xl bg-[var(--cb-primary-soft)] px-3.5 py-2.5">
                  <div className="text-xs font-bold text-[var(--cb-primary-ink)]">
                    Berikutnya: {nextItem.nama}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--cb-muted)]">
                    {fmtDateRange(nextItem.start, nextItem.end)} · Mulai {daysBetween(ref, parseIsoDay(nextItem.start))}{' '}
                    hari lagi
                  </div>
                </div>
              ) : (
                <div className="cb-subcard flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-[var(--cb-text)]">
                  <CheckCircle2 className="h-4 w-4 text-[var(--cb-up)]" />
                  Seluruh rangkaian jadwal telah selesai.
                </div>
              )}
            </div>

            <div className="mt-4">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--cb-well)]">
                <div
                  className="h-full origin-left rounded-full bg-gradient-to-r from-[var(--cb-primary)] to-[var(--cb-up)] transition-transform duration-300"
                  style={{ transform: `scaleX(${Math.max(0.02, schedPct).toFixed(4)})` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-[var(--cb-faint)]">
                <span>25 Nov 2026</span>
                <span className="font-semibold tabular-nums text-[var(--cb-text)]">
                  {Math.round(schedPct * 100)}% berjalan
                </span>
                <span>27 Jun 2027</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('jadwal')}
            className="cb-btn mt-4 w-full"
          >
            Buka Linimasa Lengkap (26 Tahap)
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>

        {/* Ringkasan Tipe SKB & Pintasan Peta */}
        <section className="cb-pane flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--cb-mix-soft)] text-[var(--cb-mix)]">
                <Layers className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-[var(--cb-text)]">Filter Cepat Tipe Tes SKB</h3>
                <p className="text-[11px] text-[var(--cb-muted)]">
                  Pilih tipe SKB untuk langsung menyaring daftar formasi
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onJumpToSkb('cat')}
                className="group rounded-2xl bg-[var(--cb-info-soft)] p-3.5 text-left shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-info)_20%,transparent)] transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <SkbPill tipe="cat" />
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--cb-info)] transition-transform group-hover:translate-x-0.5" />
                </div>
                <div className="mt-2.5 font-mono text-xl font-extrabold tabular-nums text-[var(--cb-text)]">
                  {fmtN(catCount)}
                </div>
                <div className="text-[11px] text-[var(--cb-muted)]">
                  formasi · <strong className="text-[var(--cb-text)]">{fmtN(catSeats)}</strong> kursi (100% CAT BKN)
                </div>
              </button>

              <button
                type="button"
                onClick={() => onJumpToSkb('mix')}
                className="group rounded-2xl bg-[var(--cb-mix-soft)] p-3.5 text-left shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-mix)_20%,transparent)] transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <SkbPill tipe="mix" />
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--cb-mix)] transition-transform group-hover:translate-x-0.5" />
                </div>
                <div className="mt-2.5 font-mono text-xl font-extrabold tabular-nums text-[var(--cb-text)]">
                  {fmtN(mixCount)}
                </div>
                <div className="text-[11px] text-[var(--cb-muted)]">
                  formasi · <strong className="text-[var(--cb-text)]">{fmtN(mixSeats)}</strong> kursi (CAT + Non-CAT)
                </div>
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onNavigate('instansi')}
              className="cb-btn w-full"
            >
              <Building2 className="h-3.5 w-3.5 text-[var(--cb-primary)]" />
              Peta 19 Instansi
            </button>
            <button
              type="button"
              onClick={() => onNavigate('bandingkan')}
              className="cb-btn w-full"
            >
              <TrendingUp className="h-3.5 w-3.5 text-[var(--cb-up)]" />
              Bandingkan Formasi
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
