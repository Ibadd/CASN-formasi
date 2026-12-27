import { ArrowRight, Columns2, Download, Star, Trash2 } from 'lucide-react';
import { getSkbProfile } from '../data/reference';
import { fmtN, probTxt, ratioTier, rp, rtxt, shortInst } from '../lib/model';
import type { AnnotatedRow, MenuId } from '../types';
import { KategoriPill, RatioBadge, SkbPill, StatusBadge, TIER_TEXT } from '../components/Badges';

export function ComparePage({
  cmpRows,
  favRows,
  cmpIds,
  onOpenDetail,
  onToggleCmp,
  onToggleFav,
  onClearCmp,
  onExportBackup,
  onNavigate,
}: {
  cmpRows: AnnotatedRow[];
  favRows: AnnotatedRow[];
  cmpIds: string[];
  onOpenDetail: (id: string) => void;
  onToggleCmp: (id: string) => void;
  onToggleFav: (id: string) => void;
  onClearCmp: () => void;
  onExportBackup: () => void;
  onNavigate: (menu: MenuId) => void;
}) {
  return (
    <div className="space-y-6">
      {/* Side-by-side Comparison */}
      <section className="cb-pane p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--cb-primary-soft)] text-[var(--cb-primary-ink)]">
              <Columns2 className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-[var(--cb-text)]">
                Perbandingan Formasi ({cmpRows.length}/3)
              </h3>
              <p className="text-xs text-[var(--cb-muted)]">
                Bandingkan rasio, peluang, gaji, jurusan pesaing, dan tipe tes SKB secara berdampingan.
              </p>
            </div>
          </div>
          {cmpRows.length > 0 && (
            <button
              type="button"
              onClick={onClearCmp}
              className="cb-btn cb-btn-sm hover:!bg-[var(--cb-down-soft)] hover:!text-[var(--cb-down)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Kosongkan
            </button>
          )}
        </div>

        {cmpRows.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-[var(--cb-line-2)] bg-[var(--cb-well)] p-8 text-center">
            <p className="text-sm font-semibold text-[var(--cb-text)]">
              Belum ada formasi di daftar perbandingan.
            </p>
            <p className="mt-1 text-xs text-[var(--cb-muted)]">
              Pilih hingga 3 formasi lewat tombol Bandingkan di menu Jelajah Formasi atau dari daftar Favorit di bawah.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('formasi')}
              className="cb-btn-ink mt-4"
            >
              Pilih di Jelajah Formasi
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-3.5 lg:grid-cols-3">
            {cmpRows.map((r) => {
              const skb = getSkbProfile(r);
              const tier = ratioTier(r._c.ratio);
              return (
                <article
                  key={r.id}
                  className="cb-subcard flex flex-col justify-between p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        <KategoriPill kategori={r.kategori} />
                        <SkbPill tipe={r._skb} />
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleCmp(r.id)}
                        aria-label={`Hapus ${r.jabatan} dari perbandingan`}
                        className="rounded-full p-1 text-[var(--cb-faint)] transition-colors hover:bg-[var(--cb-down-soft)] hover:text-[var(--cb-down)]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenDetail(r.id)}
                      className="mt-2.5 text-left text-sm font-extrabold leading-snug text-[var(--cb-text)] transition-colors hover:text-[var(--cb-primary-ink)]"
                    >
                      {r.jabatan}
                    </button>
                    <p className="mt-0.5 text-xs text-[var(--cb-muted)]">{shortInst(r.instansi)}</p>
                    <p className="text-[11px] text-[var(--cb-faint)]">{r.provinsi}</p>

                    <div className="mt-3.5 flex items-center justify-between rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-float)] p-3">
                      <div>
                        <div className="text-[10px] font-semibold uppercase text-[var(--cb-faint)]">Rasio</div>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <RatioBadge ratio={r._c.ratio} />
                          <StatusBadge aktual={r._c.aktual} />
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-semibold uppercase text-[var(--cb-faint)]">
                          Peluang
                        </div>
                        <div className={`font-mono text-lg font-extrabold tabular-nums ${TIER_TEXT[tier]}`}>
                          {probTxt(r._c.prob)}
                        </div>
                      </div>
                    </div>

                    <dl className="mt-3 space-y-2 text-xs">
                      <div className="flex justify-between gap-2 border-b border-[var(--cb-line)] pb-1.5">
                        <dt className="text-[var(--cb-muted)]">Kursi formasi</dt>
                        <dd className="font-mono font-bold tabular-nums text-[var(--cb-text)]">{r.kebutuhan} kursi</dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-[var(--cb-line)] pb-1.5">
                        <dt className="text-[var(--cb-muted)]">Jurusan pesaing</dt>
                        <dd className="font-mono font-bold tabular-nums text-[var(--cb-text)]">
                          {r.totalJurusanPesaing} jurusan
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-[var(--cb-line)] pb-1.5">
                        <dt className="text-[var(--cb-muted)]">Gaji maks</dt>
                        <dd className="font-mono font-bold tabular-nums text-[var(--cb-text)]">{rp(r.gajiMax)}</dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-[var(--cb-line)] pb-1.5">
                        <dt className="text-[var(--cb-muted)]">Rasio instansi BKN</dt>
                        <dd className="font-mono font-semibold tabular-nums text-[var(--cb-text)]">
                          {r._c.inst ? rtxt(r._c.inst) : '-'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[var(--cb-muted)]">Skema SKB</dt>
                        <dd className="mt-0.5 font-medium text-[var(--cb-text)]">{skb.label}</dd>
                      </div>
                    </dl>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDetail(r.id)}
                    className="cb-btn mt-4 w-full"
                  >
                    Lihat Detail &amp; Syarat
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Daftar Favorit */}
      <section className="cb-pane p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]">
              <Star className="h-4 w-4 fill-current" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-[var(--cb-text)]">
                Formasi Favorit ({fmtN(favRows.length)})
              </h3>
              <p className="text-xs text-[var(--cb-muted)]">Tersimpan otomatis di browser lokal Anda.</p>
            </div>
          </div>
          {favRows.length > 0 && (
            <button
              type="button"
              onClick={onExportBackup}
              className="cb-btn cb-btn-sm"
            >
              <Download className="h-3.5 w-3.5" />
              Export Backup JSON
            </button>
          )}
        </div>

        {favRows.length === 0 ? (
          <div className="mt-4 rounded-2xl bg-[var(--cb-well)] p-6 text-center text-xs text-[var(--cb-muted)]">
            Belum ada formasi yang ditandai bintang. Klik ikon bintang di daftar formasi untuk menyimpannya di sini.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[var(--cb-line)]">
            {favRows.map((r) => {
              const isCmp = cmpIds.includes(r.id);
              return (
                <div
                  key={r.id}
                  className="cb-row flex flex-col justify-between gap-3 rounded-xl px-2 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(r.id)}
                      className="text-left text-sm font-bold text-[var(--cb-text)] transition-colors hover:text-[var(--cb-primary-ink)]"
                    >
                      {r.jabatan}
                    </button>
                    <div className="mt-0.5 text-xs text-[var(--cb-muted)]">
                      {shortInst(r.instansi)} · {r.kebutuhan} kursi · {rp(r.gajiMax)}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <KategoriPill kategori={r.kategori} />
                      <SkbPill tipe={r._skb} />
                      <RatioBadge ratio={r._c.ratio} />
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleCmp(r.id)}
                      className={`cb-btn cb-btn-sm ${
                        isCmp
                          ? '!bg-[var(--cb-primary-soft)] !text-[var(--cb-primary-ink)] !shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-primary)_30%,transparent)]'
                          : ''
                      }`}
                    >
                      {isCmp ? 'Di Bandingkan' : '+ Bandingkan'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFav(r.id)}
                      aria-label="Hapus dari favorit"
                      className="cb-btn cb-btn-sm !w-8 !px-0 !text-[var(--cb-warn)] hover:!bg-[var(--cb-down-soft)] hover:!text-[var(--cb-down)]"
                    >
                      <Star className="h-4 w-4 fill-current" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
