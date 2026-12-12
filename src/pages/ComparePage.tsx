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
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Columns2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Perbandingan Formasi ({cmpRows.length}/3)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bandingkan rasio, peluang, gaji, jurusan pesaing, dan tipe tes SKB secara berdampingan.
              </p>
            </div>
          </div>
          {cmpRows.length > 0 && (
            <button
              type="button"
              onClick={onClearCmp}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Kosongkan
            </button>
          )}
        </div>

        {cmpRows.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-800/40">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Belum ada formasi di daftar perbandingan.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Pilih hingga 3 formasi lewat tombol Bandingkan di menu Jelajah Formasi atau dari daftar Favorit di bawah.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('formasi')}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-blue-700"
            >
              Pilih di Jelajah Formasi
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-3 lg:grid-cols-3">
            {cmpRows.map((r) => {
              const skb = getSkbProfile(r);
              const tier = ratioTier(r._c.ratio);
              return (
                <article
                  key={r.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/40"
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
                        className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenDetail(r.id)}
                      className="mt-2.5 text-left text-sm font-extrabold leading-snug text-slate-900 hover:text-blue-700 dark:text-white dark:hover:text-blue-400"
                    >
                      {r.jabatan}
                    </button>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{shortInst(r.instansi)}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{r.provinsi}</p>

                    <div className="mt-3.5 flex items-center justify-between rounded-xl bg-white p-3 ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-700/80">
                      <div>
                        <div className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">Rasio</div>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <RatioBadge ratio={r._c.ratio} />
                          <StatusBadge aktual={r._c.aktual} />
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                          Peluang
                        </div>
                        <div className={`font-mono text-lg font-extrabold ${TIER_TEXT[tier]}`}>
                          {probTxt(r._c.prob)}
                        </div>
                      </div>
                    </div>

                    <dl className="mt-3 space-y-2 text-xs">
                      <div className="flex justify-between gap-2 border-b border-slate-200/60 pb-1.5 dark:border-slate-700/70">
                        <dt className="text-slate-500 dark:text-slate-400">Kursi formasi</dt>
                        <dd className="font-mono font-bold text-slate-900 dark:text-white">{r.kebutuhan} kursi</dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-slate-200/60 pb-1.5 dark:border-slate-700/70">
                        <dt className="text-slate-500 dark:text-slate-400">Jurusan pesaing</dt>
                        <dd className="font-mono font-bold text-slate-900 dark:text-white">
                          {r.totalJurusanPesaing} jurusan
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-slate-200/60 pb-1.5 dark:border-slate-700/70">
                        <dt className="text-slate-500 dark:text-slate-400">Gaji maks</dt>
                        <dd className="font-mono font-bold text-slate-900 dark:text-white">{rp(r.gajiMax)}</dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-slate-200/60 pb-1.5 dark:border-slate-700/70">
                        <dt className="text-slate-500 dark:text-slate-400">Rasio instansi BKN</dt>
                        <dd className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {r._c.inst ? rtxt(r._c.inst) : '-'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500 dark:text-slate-400">Skema SKB</dt>
                        <dd className="mt-0.5 font-medium text-slate-800 dark:text-slate-200">{skb.label}</dd>
                      </div>
                    </dl>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDetail(r.id)}
                    className="mt-4 w-full rounded-xl bg-white py-2 text-xs font-bold text-blue-700 ring-1 ring-slate-200 transition-colors hover:bg-blue-50 dark:bg-slate-900 dark:text-blue-400 dark:ring-slate-700 dark:hover:bg-slate-800"
                  >
                    Lihat Detail & Syarat
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Daftar Favorit */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Formasi Favorit ({fmtN(favRows.length)})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Tersimpan otomatis di browser lokal Anda.</p>
            </div>
          </div>
          {favRows.length > 0 && (
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              Export Backup JSON
            </button>
          )}
        </div>

        {favRows.length === 0 ? (
          <div className="mt-4 rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
            Belum ada formasi yang ditandai bintang. Klik ikon bintang di daftar formasi untuk menyimpannya di sini.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {favRows.map((r) => {
              const isCmp = cmpIds.includes(r.id);
              return (
                <div
                  key={r.id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(r.id)}
                      className="text-left text-sm font-bold text-slate-900 hover:text-blue-700 dark:text-white dark:hover:text-blue-400"
                    >
                      {r.jabatan}
                    </button>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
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
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isCmp
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isCmp ? 'Di Bandingkan' : '+ Bandingkan'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFav(r.id)}
                      aria-label="Hapus dari favorit"
                      className="rounded-xl border border-slate-200 p-1.5 text-amber-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                    >
                      <Star className="h-4 w-4 fill-amber-400" />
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
