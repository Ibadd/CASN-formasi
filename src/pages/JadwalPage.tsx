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

  return (
    <div className="space-y-6">
      {/* Live Status Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/70">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            Status per {fmtDate(ref)}
          </div>
          <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-400">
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
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50/70 px-4 py-3 ring-1 ring-emerald-200/80 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
                >
                  <div>
                    <div className="text-sm font-extrabold text-emerald-950 dark:text-emerald-200">{it.nama}</div>
                    <div className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                      {fmtDateRange(it.start, it.end)}
                    </div>
                  </div>
                  <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 shadow-2xs dark:bg-emerald-950 dark:text-emerald-300 dark:ring-1 dark:ring-emerald-800">
                    {left === 0 ? 'Hari terakhir' : `Sisa ${left} hari`}
                  </span>
                </div>
              );
            })
          ) : nextItem ? (
            <div className="rounded-xl bg-blue-50/70 px-4 py-3 ring-1 ring-blue-200/80 dark:bg-blue-950/40 dark:ring-blue-800/60">
              <div className="text-sm font-extrabold text-blue-950 dark:text-blue-200">
                Berikutnya: {nextItem.nama}
              </div>
              <div className="mt-0.5 text-xs text-blue-800/80 dark:text-blue-300/80">
                {fmtDateRange(nextItem.start, nextItem.end)} · Mulai {daysBetween(ref, parseIsoDay(nextItem.start))} hari
                lagi
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Seluruh rangkaian jadwal telah selesai (25 Nov 2026 – 27 Jun 2027).
            </div>
          )}
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full origin-left rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-transform duration-300"
            style={{ transform: `scaleX(${Math.max(0.02, pct).toFixed(4)})` }}
          />
        </div>
      </section>

      {/* 5 Phase Cards */}
      <section aria-label="Ringkasan fase seleksi" className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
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
              className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all ${
                sel
                  ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-400 dark:border-blue-500 dark:bg-blue-950/50 dark:ring-blue-600'
                  : 'border-slate-200/80 bg-white hover:border-blue-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold ${
                    st === 'done'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                      : st === 'active'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {st === 'done' ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    st === 'active'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                      : st === 'done'
                        ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        : 'bg-amber-50 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                  }`}
                >
                  {st === 'active' ? 'Berlangsung' : st === 'done' ? 'Selesai' : 'Akan datang'}
                </span>
              </div>
              <div className="mt-3">
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">{ph.nama}</div>
                <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{ph.rentang}</div>
                <div className="mt-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400">{cnt} tahap</div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Timeline Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Linimasa Resmi CPNS 2026</h3>
          </div>
          <div className="flex gap-1.5" role="tablist" aria-label="Filter tampilan jadwal">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'utama'}
              onClick={() => setTab('utama')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                tab === 'utama'
                  ? 'bg-slate-900 text-white dark:bg-blue-600'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              Tahap utama ({keyCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'semua'}
              onClick={() => setTab('semua')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                tab === 'semua'
                  ? 'bg-slate-900 text-white dark:bg-blue-600'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              Semua ({SCHED_ITEMS.length})
            </button>
          </div>
        </div>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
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
                  st === 'active' ? 'rounded-xl bg-emerald-50/50 px-3 dark:bg-emerald-950/30' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                      st === 'done'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                        : st === 'active'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {st === 'done' ? <Check className="h-3.5 w-3.5" /> : it.no}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                      <span>{it.nama}</span>
                      {it.tag && <SkbPill tipe={it.tag} />}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{phaseMap[it.phase]}</span>
                      {rel && (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <Clock className="h-3 w-3" />
                          {rel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pl-9 sm:flex-col sm:items-end sm:gap-1 sm:pl-0">
                  <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {fmtDateRange(it.start, it.end)}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      st === 'active'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                        : st === 'done'
                          ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {st === 'active' ? 'Berlangsung' : st === 'done' ? 'Selesai' : 'Terjadwal'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Sumber: <strong>Surat Kepala BKN No. 7758/B-KS.04.01/SD/K/2026</strong> (24 November 2026) tentang Jadwal
          Seleksi Pengadaan CPNS T.A. 2026. Jadwal dapat berubah sesuai penyesuaian Panselnas/instansi.
        </p>
      </section>

      {/* Panduan Ambang Batas SKD */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">
          Ringkasan Bobot Nilai Akhir: SKD (40%) + SKB (60%)
        </h3>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Peserta yang lulus ambang batas SKD (KepmenPANRB No. 674 Tahun 2026) dan masuk peringkat 3x jumlah kebutuhan
          berhak mengikuti SKB.
        </p>
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Komponen SKD (100 menit)</th>
                <th className="px-3.5 py-2.5 text-right font-semibold">Jumlah Soal</th>
                <th className="px-3.5 py-2.5 text-right font-semibold">Ambang Batas (Umum)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {SKD_ROWS.map((row) => (
                <tr key={row.nama}>
                  <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">{row.nama}</td>
                  <td className="px-3.5 py-2.5 text-right font-mono font-semibold text-slate-700 dark:text-slate-300">
                    {row.soal}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-mono font-bold text-rose-600 dark:text-rose-400">
                    {row.nab}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-50/80 font-bold dark:bg-slate-800/50">
                <td className="px-3.5 py-2.5 text-slate-900 dark:text-white">Total SKD (40% nilai akhir)</td>
                <td className="px-3.5 py-2.5 text-right font-mono text-slate-900 dark:text-white">110</td>
                <td className="px-3.5 py-2.5 text-right font-mono text-slate-900 dark:text-white">Min. 311</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
