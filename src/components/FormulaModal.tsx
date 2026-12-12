import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import { X } from 'lucide-react';

export function FormulaModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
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
            className="relative max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200 focus:outline-none dark:bg-slate-900 dark:ring-slate-800"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup penjelasan rumus"
              className="absolute top-4 right-4 rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 id="formulaModalTitle" className="pr-8 text-lg font-extrabold text-slate-900 dark:text-white">
              Cara Hitung Rasio & Peluang
            </h3>

            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <p>
                <strong className="text-slate-900 dark:text-white">Rasio resmi instansi (BKN)</strong> = pelamar BKN dibagi
                total kursi instansi (semua jurusan). Basis bisa diganti kapan saja di header:{' '}
                <em className="text-slate-800 dark:text-slate-200">Total Pelamar</em> (lebih konservatif) atau{' '}
                <em className="text-slate-800 dark:text-slate-200">Sudah Submit</em> (sudah finalisasi).
              </p>
              <p>
                <span className="inline-flex rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Estimasi
                </span>{' '}
                per formasi dihitung dari rasio instansi yang dikalibrasi dengan empat faktor objektif. Karena BKN belum
                merilis angka pelamar per jabatan, hasil ini bersifat indikatif.
              </p>

              <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:bg-slate-950 dark:ring-1 dark:ring-slate-800">
{`Indeks    = f_kuota × f_jurusan × f_gaji × f_lokasi
f_kuota   = (median kursi / kursi)^0,2   (0,6 – 1,8)
f_jurusan = 1 jur: 0,90 · 2 jur: 1,00 · 3–5: 1,15–1,25 · >5: 1,50
f_gaji    = (gaji maks / median)^0,5     (0,8 – 1,3)
f_lokasi  = Jawa/DKI: 1,25 · luar Jawa: 0,85 · tidak diketahui: 1,00

Rasio formasi = Rasio instansi × Indeks / rata-rata Indeks (min 1)
Peluang       = min(100, 100 / rasio) %`}
              </pre>

              <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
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

              <div className="pt-2">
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
