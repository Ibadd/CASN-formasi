import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import {
  Columns2,
  Copy,
  ExternalLink,
  MapPin,
  ShieldAlert,
  Star,
  X,
} from 'lucide-react';
import { getSkbProfile, SKD_ROWS } from '../data/reference';
import {
  BASIS_LABEL,
  fmtN,
  fmtShortDay,
  formatSummaryText,
  isOlderSnapshotDate,
  probTxt,
  ratioTier,
  rp,
  rtxt,
} from '../lib/model';
import type { AnnotatedRow, BasisType, InstansiStat } from '../types';
import { KategoriPill, SkbPill, StatusBadge, TIER_TEXT } from './Badges';

export function DetailModal({
  row,
  instStat,
  latestBknDate,
  basis,
  isFav,
  isCmp,
  onClose,
  onToggleFav,
  onToggleCmp,
  onSetActual,
  onToast,
}: {
  row: AnnotatedRow | null;
  instStat?: InstansiStat;
  latestBknDate?: string;
  basis: BasisType;
  isFav: boolean;
  isCmp: boolean;
  onClose: () => void;
  onToggleFav: (id: string) => void;
  onToggleCmp: (id: string) => void;
  onSetActual: (id: string, value: string) => void;
  onToast: (msg: string, kind?: 'ok' | 'warn' | 'err') => void;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLTextAreaElement>(null);
  const [fallbackText, setFallbackText] = useState<string | null>(null);

  useEffect(() => {
    setFallbackText(null);
  }, [row?.id]);

  useEffect(() => {
    if (!row) return;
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
  }, [row, onClose]);

  const handleCopySync = () => {
    if (!row) return;
    const txt = formatSummaryText(row, basis);
    const showFallback = () => {
      setFallbackText(txt);
      requestAnimationFrame(() => {
        fallbackRef.current?.focus();
        fallbackRef.current?.select();
      });
      onToast('Salin otomatis diblokir browser. Tekan Ctrl+C pada kotak ringkasan.', 'warn');
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        navigator.clipboard.writeText(txt).then(
          () => onToast('Ringkasan formasi disalin ke clipboard.', 'ok'),
          showFallback,
        );
        return;
      } catch {
        showFallback();
        return;
      }
    }
    showFallback();
  };

  const skb = row ? getSkbProfile(row) : null;

  return createPortal(
    <AnimatePresence>
      {row && skb && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <m.div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="detailModalTitle"
            tabIndex={-1}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl ring-1 ring-slate-200 focus:outline-none dark:bg-slate-900 dark:ring-slate-800 sm:rounded-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <KategoriPill kategori={row.kategori} />
                  <SkbPill tipe={row._skb} />
                  <StatusBadge aktual={row._c.aktual} />
                </div>
                <h3
                  id="detailModalTitle"
                  className="mt-2 text-lg font-extrabold leading-snug text-slate-900 dark:text-white sm:text-xl"
                >
                  {row.jabatan}
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                  <span className="truncate">
                    {row.instansi} &middot;{' '}
                    {row.provinsi === 'Wilayah tidak disebutkan'
                      ? 'Wilayah tidak disebutkan'
                      : `${row.provinsi}${row.kabkota ? `, ${row.kabkota}` : ''}`}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup detail formasi"
                className="shrink-0 rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Highlight Metrics */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70 dark:bg-slate-800/70 dark:ring-slate-700/70">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Rasio formasi</div>
                  <div className={`mt-1 font-mono text-lg font-extrabold ${TIER_TEXT[ratioTier(row._c.ratio)]}`}>
                    {rtxt(row._c.ratio)}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70 dark:bg-slate-800/70 dark:ring-slate-700/70">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Peluang masuk</div>
                  <div className={`mt-1 font-mono text-lg font-extrabold ${TIER_TEXT[ratioTier(row._c.ratio)]}`}>
                    {probTxt(row._c.prob)}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70 dark:bg-slate-800/70 dark:ring-slate-700/70">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Rasio instansi BKN</div>
                  <div
                    className={`mt-1 font-mono text-lg font-extrabold ${
                      row._c.inst ? TIER_TEXT[ratioTier(row._c.inst)] : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {row._c.inst ? rtxt(row._c.inst) : '-'}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70 dark:bg-slate-800/70 dark:ring-slate-700/70">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Kursi / Pesaing</div>
                  <div className="mt-1 font-mono text-lg font-extrabold text-slate-900 dark:text-white">
                    {row.kebutuhan}{' '}
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      / {row.totalJurusanPesaing} jur
                    </span>
                  </div>
                </div>
              </div>

              {/* Secondary Specs */}
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 p-3.5 text-xs dark:border-slate-800 sm:grid-cols-3">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Rentang Gaji</span>
                  <div className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {rp(row.gajiMin)} – {rp(row.gajiMax)}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Batas Usia</span>
                  <div className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                    {row.usiaMin} – {row.usiaMax} tahun
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Total Kursi Instansi</span>
                  <div className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {fmtN(row.totalKebutuhanInstansi || 0)} kursi
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Pelamar BKN Instansi</span>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
                    <span>{instStat ? fmtN(instStat.pelamarBkn) : '-'}</span>
                    {instStat?.updatedAt && isOlderSnapshotDate(instStat.updatedAt, latestBknDate) && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                        per {fmtShortDay(instStat.updatedAt)}
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Submit BKN Instansi</span>
                  <div className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {instStat ? fmtN(instStat.submitBkn) : '-'}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Basis Aktif</span>
                  <div className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">{BASIS_LABEL[basis]}</div>
                </div>
              </div>

              {/* Override Pelamar Aktual */}
              <div className="rounded-xl bg-blue-50/70 p-4 ring-1 ring-blue-200/70 dark:bg-blue-950/40 dark:ring-blue-900/70">
                <label htmlFor="modalPelamarInput" className="block text-xs font-bold text-blue-950 dark:text-blue-200">
                  Pelamar aktual formasi (override manual)
                </label>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <input
                    id="modalPelamarInput"
                    type="number"
                    min={0}
                    value={row._c.aktual && row._c.pelamar ? row._c.pelamar : ''}
                    onChange={(e) => onSetActual(row.id, e.target.value)}
                    placeholder="Masukkan jumlah pelamar..."
                    className="w-48 rounded-lg border border-blue-200 bg-white px-3 py-1.5 font-mono text-sm text-slate-900 shadow-2xs focus:border-blue-500 focus:outline-none dark:border-blue-800 dark:bg-slate-900 dark:text-white"
                  />
                  <span className="text-xs text-blue-900/75 dark:text-blue-300/80">
                    Kosongkan untuk kembali ke estimasi. Tersimpan lokal di browser.
                  </span>
                </div>
              </div>

              {/* SKD & SKB Card */}
              <section className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40 sm:p-5">
                <div className="space-y-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        Seleksi Kompetensi Dasar (SKD)
                      </h4>
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800 dark:bg-sky-950/70 dark:text-sky-300">
                        Bobot 40% · CAT BKN
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      110 soal (100 menit). Ambang batas kebutuhan umum sesuai KepmenPANRB No. 674 Tahun 2026.
                    </p>
                    <div className="mt-2.5 overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-700/80 dark:bg-slate-900">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/80 dark:text-slate-400">
                          <tr>
                            <th className="px-3 py-2 font-semibold">Komponen</th>
                            <th className="px-3 py-2 text-right font-semibold">Soal</th>
                            <th className="px-3 py-2 text-right font-semibold">Ambang Batas</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {SKD_ROWS.map((x) => (
                            <tr key={x.nama}>
                              <td className="px-3 py-2 text-slate-800 dark:text-slate-200">{x.nama}</td>
                              <td className="px-3 py-2 text-right font-mono font-semibold text-slate-700 dark:text-slate-300">
                                {x.soal}
                              </td>
                              <td className="px-3 py-2 text-right font-mono font-semibold text-rose-600 dark:text-rose-400">
                                {x.nab}
                              </td>
                            </tr>
                          ))}
                          <tr className="bg-slate-50/80 font-semibold dark:bg-slate-800/50">
                            <td className="px-3 py-2 text-slate-900 dark:text-white">Total bobot SKD</td>
                            <td className="px-3 py-2 text-right font-mono text-slate-900 dark:text-white">40%</td>
                            <td className="px-3 py-2 text-right text-slate-600 dark:text-slate-300">Min. 311 (Umum)</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <hr className="border-slate-200 dark:border-slate-700" />

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        Seleksi Kompetensi Bidang (SKB)
                      </h4>
                      <SkbPill tipe={skb.tipe} />
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {skb.label} &middot; <span className="text-slate-500 dark:text-slate-400">{skb.cakupan}</span>
                    </p>
                    <div className="mt-2.5 overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-700/80 dark:bg-slate-900">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/80 dark:text-slate-400">
                          <tr>
                            <th className="px-3 py-2 font-semibold">Komponen</th>
                            <th className="px-3 py-2 text-right font-semibold">Bobot</th>
                            <th className="px-3 py-2 text-right font-semibold">Sifat</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {skb.items.map((it) => (
                            <tr key={it.nama}>
                              <td className="px-3 py-2 text-slate-800 dark:text-slate-200">{it.nama}</td>
                              <td className="px-3 py-2 text-right font-mono font-semibold text-slate-700 dark:text-slate-300">
                                {it.bobot}
                              </td>
                              <td
                                className={`px-3 py-2 text-right font-medium ${
                                  it.gugur
                                    ? 'font-semibold text-rose-600 dark:text-rose-400'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {it.sifat}
                              </td>
                            </tr>
                          ))}
                          <tr className="bg-slate-50/80 font-semibold dark:bg-slate-800/50">
                            <td className="px-3 py-2 text-slate-900 dark:text-white">Total bobot SKB</td>
                            <td className="px-3 py-2 text-right font-mono text-slate-900 dark:text-white">{skb.total}</td>
                            <td className="px-3 py-2 text-right text-slate-600 dark:text-slate-300">60% nilai akhir</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    {skb.catatan && (
                      <p className="mt-2.5 rounded-lg bg-white p-2.5 text-xs leading-relaxed text-slate-600 ring-1 ring-slate-200/80 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700/80">
                        {skb.catatan}
                      </p>
                    )}
                    <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">Sumber: {skb.sumber}</p>
                  </div>
                </div>
              </section>

              {/* Details */}
              <div className="space-y-4 text-sm">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Lokasi / Unit Penempatan
                  </h4>
                  <p className="mt-1 text-slate-800 dark:text-slate-200">{row.lokasi}</p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Uraian Tugas
                  </h4>
                  <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">{row.tugas || '-'}</p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Dokumen Wajib ({row.dokumen.length})
                  </h4>
                  <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {row.dokumen.map((d, idx) => (
                      <li key={idx}>{d}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Jurusan Pesaing ({row.daftarJurusanLengkap.length})
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {row.daftarJurusanLengkap.map((j, idx) => (
                      <span
                        key={`${j}-${idx}`}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {j}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-3.5 text-xs text-amber-950 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200">
                  <div className="flex items-center gap-1.5 font-bold">
                    <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    Samapta & Tes Fisik
                  </div>
                  <p className="mt-1">
                    <strong>Samapta:</strong> {row.samapta || '-'}
                  </p>
                  <p className="mt-0.5">
                    <strong>Tes kesehatan/fisik:</strong> {row.tesFisik || '-'}
                  </p>
                  <p className="mt-1 text-amber-900/80 dark:text-amber-300/80">{row.catatanSamapta}</p>
                </div>

                {fallbackText && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
                    <label
                      htmlFor="copyFallbackTextarea"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Salin manual ringkasan formasi:
                    </label>
                    <textarea
                      id="copyFallbackTextarea"
                      ref={fallbackRef}
                      readOnly
                      rows={5}
                      value={fallbackText}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-xs text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/80 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/95 sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFav(row.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    isFav
                      ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:ring-amber-700'
                      : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700'
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-amber-500 text-amber-500' : ''}`} />
                  {isFav ? 'Favorit' : 'Simpan'}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleCmp(row.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    isCmp
                      ? 'bg-blue-100 text-blue-900 ring-1 ring-blue-300 dark:bg-blue-950/80 dark:text-blue-300 dark:ring-blue-700'
                      : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700'
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  {isCmp ? 'Di Perbandingan' : 'Bandingkan'}
                </button>
                <button
                  type="button"
                  onClick={handleCopySync}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Salin
                </button>
              </div>
              <a
                href={row.linkSscasn}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
              >
                Portal SSCASN
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
