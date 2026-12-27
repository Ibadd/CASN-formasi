import { useState } from 'react';
import { CalendarClock, Check, CheckCircle2, Clock } from 'lucide-react';
import { SCHED_ITEMS, SCHED_PHASES, SKD_ROWS } from '../data/reference';
import {
  clamp,
  daysBetween,
  fmtDate,
  fmtDateRange,
  parseIsoDay,
  schedStatus,
  todayDay,
} from '../lib/model';
import type { SchedPhase } from '../types';
import { SkbPill } from '../components/Badges';
import { Segmented } from '../components/CorbelPrimitives';

type SchedTab = 'utama' | 'semua' | SchedPhase['id'];

export function JadwalPage() {
  const [tab, setTab] = useState<SchedTab>('utama');
  const ref = todayDay();

  const activeItems = SCHED_ITEMS.filter((x) => schedStatus(x.start, x.end, ref) === 'active');
  const nextItem = SCHED_ITEMS.find((x) => schedStatus(x.start, x.end, ref) === 'upcoming');
  const doneCount = SCHED_ITEMS.filter((x) => schedStatus(x.start, x.end, ref) === 'done').length;

  const overallStart = parseIsoDay(SCHED_ITEMS[0].start);
  const overallEnd = parseIsoDay(SCHED_ITEMS[SCHED_ITEMS.length - 1].end);
  const pct = clamp(
    (ref.getTime() - overallStart.getTime()) / Math.max(1, overallEnd.getTime() - overallStart.getTime()),
    0,
    1,
  );

  const keyCount = SCHED_ITEMS.filter((x) => x.key).length;
  const shown = SCHED_ITEMS.filter((x) => {
    if (tab === 'utama') return x.key;
    if (tab === 'semua') return true;
    return x.phase === tab;
  });

  const phaseMap: Record<string, string> = {};
  for (const p of SCHED_PHASES) phaseMap[p.id] = p.nama;

  const topTabValue: 'utama' | 'semua' = tab === 'semua' ? 'semua' : 'utama';

  return (
    <div className="space-y-6">
      {/* Live Status Card */}
      <section className="cb-pane p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--cb-up-soft)] px-3 py-1 text-xs font-bold text-[var(--cb-up)]">
            <span className="h-2 w-2 rounded-full bg-[var(--cb-up)]" />
            Status per {fmtDate(ref)}
          </div>
          <span className="font-mono text-xs font-bold tabular-nums text-[var(--cb-muted)]">
            {doneCount}/{SCHED_ITEMS.length} tahap selesai ({Math.round(pct * 100)}%)
          </span>
        </div>

        <div className="mt-4 space-y-2">
          {activeItems.length > 0 ? (
            activeItems.map((it) => {
              const left = daysBetween(ref, parseIsoDay(it.end));
              return (
                <div
                  key={it.no}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--cb-up-soft)] px-4 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-up)_20%,transparent)]"
                >
                  <div>
                    <div className="text-sm font-extrabold text-[var(--cb-text)]">{it.nama}</div>
                    <div className="text-xs text-[var(--cb-muted)]">
                      {fmtDateRange(it.start, it.end)}
                    </div>
                  </div>
                  <span className="rounded-full bg-[var(--cb-glass-3)] px-3 py-1 font-mono text-xs font-bold tabular-nums text-[var(--cb-up)] shadow-[inset_0_0_0_1px_var(--cb-line)]">
                    {left === 0 ? 'Hari terakhir' : `Sisa ${left} hari`}
                  </span>
                </div>
              );
            })
          ) : nextItem ? (
            <div className="rounded-2xl bg-[var(--cb-primary-soft)] px-4 py-3">
              <div className="text-sm font-extrabold text-[var(--cb-primary-ink)]">
                Berikutnya: {nextItem.nama}
              </div>
              <div className="mt-0.5 text-xs text-[var(--cb-muted)]">
                {fmtDateRange(nextItem.start, nextItem.end)} · Mulai {daysBetween(ref, parseIsoDay(nextItem.start))} hari
                lagi
              </div>
            </div>
          ) : (
            <div className="cb-subcard flex items-center gap-2 px-4 py-3 text-sm font-bold text-[var(--cb-text)]">
              <CheckCircle2 className="h-4 w-4 text-[var(--cb-up)]" />
              Seluruh rangkaian jadwal telah selesai (25 Nov 2026 – 27 Jun 2027).
            </div>
          )}
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--cb-well)]">
          <div
            className="h-full origin-left rounded-full bg-gradient-to-r from-[var(--cb-primary)] to-[var(--cb-up)] transition-transform duration-300"
            style={{ transform: `scaleX(${Math.max(0.02, pct).toFixed(4)})` }}
          />
        </div>
      </section>

      {/* 5 Phase Cards */}
      <section aria-label="Ringkasan fase seleksi" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {SCHED_PHASES.map((ph, idx) => {
          const st = schedStatus(ph.start, ph.end, ref);
          const sel = tab === ph.id;
          const cnt = SCHED_ITEMS.filter((x) => x.phase === ph.id).length;
          return (
            <button
              key={ph.id}
              type="button"
              aria-pressed={sel}
              onClick={() => setTab(sel ? 'utama' : ph.id)}
              className={`cb-pane flex flex-col justify-between p-4 text-left transition-all ${
                sel
                  ? '!bg-[var(--cb-primary-soft)] !shadow-[inset_0_0_0_1.5px_var(--cb-primary),var(--cb-shadow-lift)]'
                  : 'hover:-translate-y-0.5 hover:shadow-[inset_0_0_0_1px_var(--cb-rim),var(--cb-shadow-lift)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold ${
                    st === 'done'
                      ? 'bg-[var(--cb-up-soft)] text-[var(--cb-up)]'
                      : st === 'active'
                        ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                        : 'bg-[var(--cb-well)] text-[var(--cb-muted)]'
                  }`}
                >
                  {st === 'done' ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    st === 'active'
                      ? 'bg-[var(--cb-up-soft)] text-[var(--cb-up)]'
                      : st === 'done'
                        ? 'bg-[var(--cb-well)] text-[var(--cb-muted)]'
                        : 'bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]'
                  }`}
                >
                  {st === 'active' ? 'Berlangsung' : st === 'done' ? 'Selesai' : 'Akan datang'}
                </span>
              </div>
              <div className="mt-3">
                <div className="text-sm font-extrabold text-[var(--cb-text)]">{ph.nama}</div>
                <div className="mt-0.5 text-[11px] text-[var(--cb-muted)]">{ph.rentang}</div>
                <div className="mt-1 text-[11px] font-semibold text-[var(--cb-primary-ink)]">{cnt} tahap</div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Timeline Card */}
      <section className="cb-pane p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cb-line)] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--cb-primary-soft)] text-[var(--cb-primary-ink)]">
              <CalendarClock className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-[var(--cb-text)]">Linimasa Resmi CPNS 2026</h3>
              {tab !== 'utama' && tab !== 'semua' && (
                <p className="text-[11px] text-[var(--cb-primary-ink)]">
                  Menampilkan fase: {phaseMap[tab]}
                </p>
              )}
            </div>
          </div>

          <Segmented
            items={[
              { id: 'utama', label: 'Tahap utama' },
              { id: 'semua', label: 'Semua' },
            ]}
            counts={{ utama: keyCount, semua: SCHED_ITEMS.length }}
            value={topTabValue}
            onChange={(v) => setTab(v)}
            label="Filter tampilan jadwal"
            tabs
            small
          />
        </div>

        <div className="mt-4 divide-y divide-[var(--cb-line)]">
          {shown.map((it) => {
            const st = schedStatus(it.start, it.end, ref);
            let rel = '';
            if (st === 'active') {
              const left = daysBetween(ref, parseIsoDay(it.end));
              rel = left === 0 ? 'Hari terakhir' : `Sisa ${left} hari`;
            } else if (st === 'upcoming') {
              const d = daysBetween(ref, parseIsoDay(it.start));
              if (d <= 45) rel = `Mulai ${d} hari lagi`;
            }

            return (
              <div
                key={it.no}
                className={`flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center ${
                  st === 'active'
                    ? 'my-1 rounded-2xl bg-[var(--cb-up-soft)] px-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-up)_18%,transparent)]'
                    : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                      st === 'done'
                        ? 'bg-[var(--cb-up-soft)] text-[var(--cb-up)]'
                        : st === 'active'
                          ? 'bg-[var(--cb-up)] text-[#F4F8F7] dark:text-[#0F171C]'
                          : 'bg-[var(--cb-well)] text-[var(--cb-muted)]'
                    }`}
                  >
                    {st === 'done' ? <Check className="h-3.5 w-3.5" /> : it.no}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-[var(--cb-text)]">
                      <span>{it.nama}</span>
                      {it.tag && <SkbPill tipe={it.tag} />}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--cb-muted)]">
                      <span>{phaseMap[it.phase]}</span>
                      {rel && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[var(--cb-up)]">
                          <Clock className="h-3 w-3" />
                          {rel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pl-9 sm:flex-col sm:items-end sm:gap-1 sm:pl-0">
                  <span className="font-mono text-xs font-semibold tabular-nums text-[var(--cb-text)]">
                    {fmtDateRange(it.start, it.end)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      st === 'active'
                        ? 'bg-[var(--cb-glass-3)] text-[var(--cb-up)]'
                        : 'bg-[var(--cb-well)] text-[var(--cb-muted)]'
                    }`}
                  >
                    {st === 'active' ? 'Berlangsung' : st === 'done' ? 'Selesai' : 'Terjadwal'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-4 border-t border-[var(--cb-line)] pt-3 text-[11px] leading-relaxed text-[var(--cb-faint)]">
          Sumber: <strong className="text-[var(--cb-muted)]">Surat Kepala BKN No. 7758/B-KS.04.01/SD/K/2026</strong>{' '}
          (24 November 2026) tentang Jadwal Seleksi Pengadaan CPNS T.A. 2026. Jadwal dapat berubah sesuai penyesuaian
          Panselnas/instansi.
        </p>
      </section>

      {/* Panduan Ambang Batas SKD */}
      <section className="cb-pane p-5">
        <h3 className="text-sm font-extrabold text-[var(--cb-text)] sm:text-base">
          Ringkasan Bobot Nilai Akhir: SKD (40%) + SKB (60%)
        </h3>
        <p className="mt-1 text-xs text-[var(--cb-muted)]">
          Peserta yang lulus ambang batas SKD (KepmenPANRB No. 674 Tahun 2026) dan masuk peringkat 3x jumlah kebutuhan
          berhak mengikuti SKB.
        </p>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-glass-2)]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--cb-well)] text-[var(--cb-muted)]">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Komponen SKD (100 menit)</th>
                <th className="px-3.5 py-2.5 text-right font-semibold">Jumlah Soal</th>
                <th className="px-3.5 py-2.5 text-right font-semibold">Ambang Batas (Umum)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--cb-line)]">
              {SKD_ROWS.map((row) => (
                <tr key={row.nama} className="cb-row">
                  <td className="px-3.5 py-2.5 font-medium text-[var(--cb-text)]">{row.nama}</td>
                  <td className="px-3.5 py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--cb-muted)]">
                    {row.soal}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-mono font-bold tabular-nums text-[var(--cb-down)]">
                    {row.nab}
                  </td>
                </tr>
              ))}
              <tr className="bg-[var(--cb-well)] font-bold">
                <td className="px-3.5 py-2.5 text-[var(--cb-text)]">Total SKD (40% nilai akhir)</td>
                <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-text)]">110</td>
                <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-text)]">Min. 311</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
