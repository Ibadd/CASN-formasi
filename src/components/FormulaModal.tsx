import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import { ArrowRight, CheckCircle2, Edit3, Sparkles, X } from 'lucide-react';
import type { CpnsMeta } from '../types';

export function FormulaModal({
  open,
  onClose,
  meta,
}: {
  open: boolean;
  onClose: () => void;
  meta?: CpnsMeta;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    sheetRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [open, onClose]);

  const snapshotLabel = meta?.bkn?.labelTanggal;

  return createPortal(
    <AnimatePresence>
      {open && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <m.div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="formulaModalTitle"
            tabIndex={-1}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl ring-1 ring-slate-200 focus:outline-none dark:bg-slate-900 dark:ring-slate-800 sm:p-6"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup info data dan cara hitung"
              className="absolute top-4 right-4 rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="pr-9">
              <h3 id="formulaModalTitle" className="text-lg font-extrabold text-slate-900 dark:text-white">
                Info Data: Aktual vs Estimasi &amp; Cara Hitung
              </h3>
              {snapshotLabel && (
                <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Snapshot resmi BKN: <span className="font-semibold text-slate-700 dark:text-slate-200">{snapshotLabel}</span>
                </p>
              )}
            </div>

            <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {/* Visual 3-Stage Flow */}
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Alur Singkat Perhitungan
                </div>
                <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-1.5">
                  <div className="flex-1 rounded-lg bg-emerald-50 px-2.5 py-2 text-center ring-1 ring-emerald-200/80 dark:bg-emerald-950/50 dark:ring-emerald-800/70">
                    <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">1. Data Aktual BKN</div>
                    <div className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-100">Tingkat Instansi</div>
                  </div>
                  <ArrowRight className="mx-auto h-3.5 w-3.5 shrink-0 rotate-90 text-slate-400 sm:rotate-0" />
                  <div className="flex-1 rounded-lg bg-white px-2.5 py-2 text-center ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                    <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">2. Rasio Instansi</div>
                    <div className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-100">Aktual (Semua Jurusan)</div>
                  </div>
                  <ArrowRight className="mx-auto h-3.5 w-3.5 shrink-0 rotate-90 text-slate-400 sm:rotate-0" />
                  <div className="flex-1 rounded-lg bg-white px-2.5 py-2 text-center ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                    <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">3. Kalibrasi 4 Faktor</div>
                    <div className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-100">Kuota, Jurusan, Gaji, Lokasi</div>
                  </div>
                  <ArrowRight className="mx-auto h-3.5 w-3.5 shrink-0 rotate-90 text-slate-400 sm:rotate-0" />
                  <div className="flex-1 rounded-lg bg-amber-50 px-2.5 py-2 text-center ring-1 ring-amber-200/80 dark:bg-amber-950/50 dark:ring-amber-800/70">
                    <div className="text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">Hasil Indikatif</div>
                    <div className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-100">Estimasi per Formasi</div>
                  </div>
                </div>
              </div>

              {/* 3 Comparison Cards */}
              <div className="grid gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 dark:border-emerald-900/70 dark:bg-emerald-950/30">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    DATA AKTUAL
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-emerald-700/90 dark:text-emerald-400/90">
                    Resmi BKN &amp; SSCASN
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    Jumlah pelamar &amp; submit per instansi (mencakup semua jurusan/jabatan), jumlah kursi formasi &amp; total
                    kursi instansi, serta <strong>Rasio Instansi</strong>.
                  </p>
                </div>

                <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5 dark:border-amber-900/70 dark:bg-amber-950/30">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-800 dark:text-amber-300">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    ESTIMASI
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-amber-700/90 dark:text-amber-400/90">
                    Per Baris Formasi
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    Rasio &amp; peluang pada setiap baris formasi Informatika. Ini <strong>bukan</strong> jumlah pelamar per
                    jurusan secara terpisah, karena BKN tidak membuka rincian pelamar per formasi/jurusan di portal publik.
                  </p>
                </div>

                <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-3.5 dark:border-blue-900/70 dark:bg-blue-950/30">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-800 dark:text-blue-300">
                    <Edit3 className="h-4 w-4 shrink-0" />
                    AKTUAL PER FORMASI
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-blue-700/90 dark:text-blue-400/90">
                    Input Manual Pengguna
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    Jika Anda mengisi kolom <strong>Pelamar Aktual</strong> di detail formasi atau tabel, baris tersebut
                    otomatis dihitung <strong>100% aktual</strong> tanpa rumus estimasi.
                  </p>
                </div>
              </div>

              {/* Technical Formula Section */}
              <div className="border-t border-slate-200/80 pt-3.5 dark:border-slate-800">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Detail Rumus Kalibrasi 4 Faktor</h4>
                <p className="mt-1.5">
                  <strong className="text-slate-900 dark:text-white">Rasio resmi instansi (BKN)</strong> = pelamar BKN dibagi
                  total kursi instansi (semua jurusan). Basis bisa diganti kapan saja di header/sidebar:{' '}
                  <em className="text-slate-800 dark:text-slate-200">Total Pelamar</em> (lebih konservatif) atau{' '}
                  <em className="text-slate-800 dark:text-slate-200">Sudah Submit</em> (sudah finalisasi).
                </p>

                <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:bg-slate-950 dark:ring-1 dark:ring-slate-800">
{`Indeks    = f_kuota × f_jurusan × f_gaji × f_lokasi
f_kuota   = (median kursi / kursi)^0,2   (0,6 – 1,8)
f_jurusan = 1 jur: 0,90 · 2 jur: 1,00 · 3–5: 1,15–1,25 · >5: 1,50
f_gaji    = (gaji maks / median)^0,5     (0,8 – 1,3)
f_lokasi  = Jawa/DKI: 1,25 · luar Jawa: 0,85 · tidak diketahui: 1,00

Rasio formasi = Rasio instansi × Indeks / rata-rata Indeks (min 1)
Peluang       = min(100, 100 / rasio) %`}
                </pre>

                <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800/70">
                    Hijau: Longgar (≤ 1:10)
                  </span>
                  <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-800/70">
                    Kuning: Sedang (1:10 – 1:25)
                  </span>
                  <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:ring-rose-800/70">
                    Merah: Ketat (&gt; 1:25)
                  </span>
                </div>
              </div>

              <div className="pt-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Mode Aktual (Override Manual)</h4>
                <pre className="mt-2 overflow-x-auto rounded-xl bg-blue-950 p-3.5 font-mono text-xs leading-relaxed text-blue-100 dark:ring-1 dark:ring-blue-900">
{`rasio   = pelamar / kebutuhan  → 1:X
peluang = min(100, kebutuhan / pelamar × 100) %
Contoh  : 30 pelamar, 3 kursi → 1:10,0 dan 10,0%`}
                </pre>
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
