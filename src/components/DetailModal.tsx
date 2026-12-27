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
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0D1317]/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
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
            className="cb-float relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[24px] text-[var(--cb-text)] focus:outline-none sm:rounded-[24px]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[var(--cb-line)] px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <KategoriPill kategori={row.kategori} />
                  <SkbPill tipe={row._skb} />
                  <StatusBadge aktual={row._c.aktual} />
                </div>
                <h3
                  id="detailModalTitle"
                  className="mt-2 text-lg font-extrabold leading-snug text-[var(--cb-text)] sm:text-xl"
                >
                  {row.jabatan}
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-[var(--cb-muted)]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--cb-faint)]" />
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
                className="shrink-0 rounded-full p-2 text-[var(--cb-muted)] transition-colors hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Highlight Metrics */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="cb-subcard p-3">
                  <div className="text-[11px] font-medium text-[var(--cb-muted)]">Rasio formasi</div>
                  <div className={`mt-1 font-mono text-lg font-extrabold ${TIER_TEXT[ratioTier(row._c.ratio)]}`}>
                    {rtxt(row._c.ratio)}
                  </div>
                </div>
                <div className="cb-subcard p-3">
                  <div className="text-[11px] font-medium text-[var(--cb-muted)]">Peluang masuk</div>
                  <div className={`mt-1 font-mono text-lg font-extrabold ${TIER_TEXT[ratioTier(row._c.ratio)]}`}>
                    {probTxt(row._c.prob)}
                  </div>
                </div>
                <div className="cb-subcard p-3">
                  <div className="text-[11px] font-medium text-[var(--cb-muted)]">Rasio instansi BKN</div>
                  <div
                    className={`mt-1 font-mono text-lg font-extrabold ${
                      row._c.inst ? TIER_TEXT[ratioTier(row._c.inst)] : 'text-[var(--cb-muted)]'
                    }`}
                  >
                    {row._c.inst ? rtxt(row._c.inst) : '-'}
                  </div>
                </div>
                <div className="cb-subcard p-3">
                  <div className="text-[11px] font-medium text-[var(--cb-muted)]">Kursi / Pesaing</div>
                  <div className="mt-1 font-mono text-lg font-extrabold text-[var(--cb-text)]">
                    {row.kebutuhan}{' '}
                    <span className="text-xs font-medium text-[var(--cb-muted)]">
                      / {row.totalJurusanPesaing} jur
                    </span>
                  </div>
                </div>
              </div>

              {/* Secondary Specs */}
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-surface)] p-3.5 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-[var(--cb-faint)]">Rentang Gaji</span>
                  <div className="mt-0.5 font-mono font-semibold text-[var(--cb-text)]">
                    {rp(row.gajiMin)} – {rp(row.gajiMax)}
                  </div>
                </div>
                <div>
                  <span className="text-[var(--cb-faint)]">Batas Usia</span>
                  <div className="mt-0.5 font-semibold text-[var(--cb-text)]">
                    {row.usiaMin} – {row.usiaMax} tahun
                  </div>
                </div>
                <div>
                  <span className="text-[var(--cb-faint)]">Total Kursi Instansi</span>
                  <div className="mt-0.5 font-mono font-semibold text-[var(--cb-text)]">
                    {fmtN(row.totalKebutuhanInstansi || 0)} kursi
                  </div>
                </div>
                <div>
                  <span className="text-[var(--cb-faint)]">Pelamar BKN Instansi</span>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono font-semibold text-[var(--cb-text)]">
                    <span>{instStat ? fmtN(instStat.pelamarBkn) : '-'}</span>
                    {instStat?.updatedAt && isOlderSnapshotDate(instStat.updatedAt, latestBknDate) && (
                      <span className="rounded-full bg-[var(--cb-warn-soft)] px-2 py-0.5 font-sans text-[10px] font-semibold text-[var(--cb-warn)]">
                        per {fmtShortDay(instStat.updatedAt)}
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-[var(--cb-faint)]">Submit BKN Instansi</span>
                  <div className="mt-0.5 font-mono font-semibold text-[var(--cb-text)]">
                    {instStat ? fmtN(instStat.submitBkn) : '-'}
                  </div>
                </div>
                <div>
                  <span className="text-[var(--cb-faint)]">Basis Aktif</span>
                  <div className="mt-0.5 font-semibold text-[var(--cb-text)]">{BASIS_LABEL[basis]}</div>
                </div>
              </div>

              {/* Override Pelamar Aktual */}
              <div className="rounded-2xl bg-[var(--cb-primary-soft)] p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-primary)_22%,transparent)]">
                <label htmlFor="modalPelamarInput" className="block text-xs font-bold text-[var(--cb-primary-ink)]">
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
                    className="cb-input !w-48 font-mono text-sm"
                  />
                  <span className="text-xs text-[var(--cb-muted)]">
                    Kosongkan untuk kembali ke estimasi. Tersimpan lokal di browser.
                  </span>
                </div>
              </div>

              {/* SKD & SKB Card */}
              <section className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
                <div className="space-y-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-extrabold text-[var(--cb-text)]">
                        Seleksi Kompetensi Dasar (SKD)
                      </h4>
                      <span className="rounded-full bg-[var(--cb-info-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--cb-info)]">
                        Bobot 40% · CAT BKN
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--cb-muted)]">
                      110 soal (100 menit). Ambang batas kebutuhan umum sesuai KepmenPANRB No. 674 Tahun 2026.
                    </p>
                    <div className="mt-2.5 overflow-x-auto rounded-xl border border-[var(--cb-line)] bg-[var(--cb-float)]">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[var(--cb-well)] text-[var(--cb-muted)]">
                          <tr>
                            <th className="px-3 py-2 font-semibold">Komponen</th>
                            <th className="px-3 py-2 text-right font-semibold">Soal</th>
                            <th className="px-3 py-2 text-right font-semibold">Ambang Batas</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--cb-line)]">
                          {SKD_ROWS.map((x) => (
                            <tr key={x.nama}>
                              <td className="px-3 py-2 text-[var(--cb-text)]">{x.nama}</td>
                              <td className="px-3 py-2 text-right font-mono font-semibold text-[var(--cb-muted)]">
                                {x.soal}
                              </td>
                              <td className="px-3 py-2 text-right font-mono font-semibold text-[var(--cb-down)]">
                                {x.nab}
                              </td>
                            </tr>
                          ))}
                          <tr className="bg-[var(--cb-well)] font-semibold">
                            <td className="px-3 py-2 text-[var(--cb-text)]">Total bobot SKD</td>
                            <td className="px-3 py-2 text-right font-mono text-[var(--cb-text)]">40%</td>
                            <td className="px-3 py-2 text-right text-[var(--cb-muted)]">Min. 311 (Umum)</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <hr className="border-[var(--cb-line)]" />

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-extrabold text-[var(--cb-text)]">
                        Seleksi Kompetensi Bidang (SKB)
                      </h4>
                      <SkbPill tipe={skb.tipe} />
                    </div>
                    <p className="mt-1 text-xs font-medium text-[var(--cb-text)]">
                      {skb.label} &middot; <span className="text-[var(--cb-muted)]">{skb.cakupan}</span>
                    </p>
                    <div className="mt-2.5 overflow-x-auto rounded-xl border border-[var(--cb-line)] bg-[var(--cb-float)]">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[var(--cb-well)] text-[var(--cb-muted)]">
                          <tr>
                            <th className="px-3 py-2 font-semibold">Komponen</th>
                            <th className="px-3 py-2 text-right font-semibold">Bobot</th>
                            <th className="px-3 py-2 text-right font-semibold">Sifat</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--cb-line)]">
                          {skb.items.map((it) => (
                            <tr key={it.nama}>
                              <td className="px-3 py-2 text-[var(--cb-text)]">{it.nama}</td>
                              <td className="px-3 py-2 text-right font-mono font-semibold text-[var(--cb-muted)]">
                                {it.bobot}
                              </td>
                              <td
                                className={`px-3 py-2 text-right font-medium ${
                                  it.gugur
                                    ? 'font-semibold text-[var(--cb-down)]'
                                    : 'text-[var(--cb-muted)]'
                                }`}
                              >
                                {it.sifat}
                              </td>
                            </tr>
                          ))}
                          <tr className="bg-[var(--cb-well)] font-semibold">
                            <td className="px-3 py-2 text-[var(--cb-text)]">Total bobot SKB</td>
                            <td className="px-3 py-2 text-right font-mono text-[var(--cb-text)]">{skb.total}</td>
                            <td className="px-3 py-2 text-right text-[var(--cb-muted)]">60% nilai akhir</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    {skb.catatan && (
                      <p className="mt-2.5 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-float)] p-2.5 text-xs leading-relaxed text-[var(--cb-muted)]">
                        {skb.catatan}
                      </p>
                    )}
                    <p className="mt-2 text-[11px] text-[var(--cb-faint)]">Sumber: {skb.sumber}</p>
                  </div>
                </div>
              </section>

              {/* Details */}
              <div className="space-y-4 text-sm">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--cb-faint)]">
                    Lokasi / Unit Penempatan
                  </h4>
                  <p className="mt-1 text-[var(--cb-text)]">{row.lokasi}</p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--cb-faint)]">
                    Uraian Tugas
                  </h4>
                  <p className="mt-1 leading-relaxed text-[var(--cb-muted)]">{row.tugas || '-'}</p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--cb-faint)]">
                    Dokumen Wajib ({row.dokumen.length})
                  </h4>
                  <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[var(--cb-muted)]">
                    {row.dokumen.map((d, idx) => (
                      <li key={idx}>{d}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--cb-faint)]">
                    Jurusan Pesaing ({row.daftarJurusanLengkap.length})
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {row.daftarJurusanLengkap.map((j, idx) => (
                      <span
                        key={`${j}-${idx}`}
                        className="rounded-full bg-[var(--cb-well)] px-2.5 py-0.5 text-xs font-medium text-[var(--cb-text)]"
                      >
                        {j}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-[var(--cb-warn-soft)] p-3.5 text-xs text-[var(--cb-text)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-warn)_20%,transparent)]">
                  <div className="flex items-center gap-1.5 font-bold text-[var(--cb-warn)]">
                    <ShieldAlert className="h-4 w-4" />
                    Samapta &amp; Tes Fisik
                  </div>
                  <p className="mt-1">
                    <strong>Samapta:</strong> {row.samapta || '-'}
                  </p>
                  <p className="mt-0.5">
                    <strong>Tes kesehatan/fisik:</strong> {row.tesFisik || '-'}
                  </p>
                  <p className="mt-1 text-[var(--cb-muted)]">{row.catatanSamapta}</p>
                </div>

                {fallbackText && (
                  <div className="cb-subcard p-3">
                    <label
                      htmlFor="copyFallbackTextarea"
                      className="block text-xs font-semibold text-[var(--cb-text)]"
                    >
                      Salin manual ringkasan formasi:
                    </label>
                    <textarea
                      id="copyFallbackTextarea"
                      ref={fallbackRef}
                      readOnly
                      rows={5}
                      value={fallbackText}
                      className="mt-1.5 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-float)] p-2 font-mono text-xs text-[var(--cb-text)]"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cb-line)] bg-[var(--cb-surface)] px-5 py-3.5 sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFav(row.id)}
                  className={`cb-btn cb-btn-sm ${
                    isFav
                      ? '!bg-[var(--cb-warn-soft)] !text-[var(--cb-warn)] !shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-warn)_30%,transparent)]'
                      : ''
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
                  {isFav ? 'Favorit' : 'Simpan'}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleCmp(row.id)}
                  className={`cb-btn cb-btn-sm ${
                    isCmp
                      ? '!bg-[var(--cb-primary-soft)] !text-[var(--cb-primary-ink)] !shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-primary)_30%,transparent)]'
                      : ''
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  {isCmp ? 'Di Perbandingan' : 'Bandingkan'}
                </button>
                <button type="button" onClick={handleCopySync} className="cb-btn cb-btn-sm">
                  <Copy className="h-3.5 w-3.5" />
                  Salin
                </button>
              </div>
              <a
                href={row.linkSscasn}
                target="_blank"
                rel="noopener noreferrer"
                className="cb-btn-ink cb-btn-sm"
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
