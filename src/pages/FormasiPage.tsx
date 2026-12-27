import { useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Columns2,
  Download,
  Info,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  Upload,
  X,
} from 'lucide-react';
import {
  BASIS_LABEL,
  filterRows,
  fmtN,
  rp,
  shortInst,
  SKB_LABEL,
  sortRows,
} from '../lib/model';
import type { AnnotatedRow, BasisType, FilterState, SortKey } from '../types';
import { KategoriPill, ProbBar, RatioBadge, SkbPill, StatusBadge } from '../components/Badges';
import { Segmented } from '../components/CorbelPrimitives';

type SkbFilterKey = 'all' | 'cat' | 'mix';

const SKB_SEGMENT_ITEMS: { id: SkbFilterKey; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'cat', label: 'Full CAT' },
  { id: 'mix', label: 'Campuran' },
];

export function FormasiPage({
  allRows,
  filteredRows,
  filters,
  basis,
  fav,
  cmp,
  onUpdateFilters,
  onResetFilters,
  onOpenDetail,
  onToggleFav,
  onToggleCmp,
  onSetActual,
  onExportBackup,
  onImportFile,
  onOpenFormula,
}: {
  allRows: AnnotatedRow[];
  filteredRows: AnnotatedRow[];
  filters: FilterState;
  basis: BasisType;
  fav: Record<string, 1>;
  cmp: string[];
  onUpdateFilters: (patch: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onOpenDetail: (id: string) => void;
  onToggleFav: (id: string) => void;
  onToggleCmp: (id: string) => void;
  onSetActual: (id: string, val: string) => void;
  onExportBackup: () => void;
  onImportFile: (file: File) => void;
  onOpenFormula: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const instOptions = useMemo(
    () => Array.from(new Set(allRows.map((r) => r.instansi))).sort(),
    [allRows],
  );
  const provOptions = useMemo(
    () => Array.from(new Set(allRows.map((r) => r.provinsi))).sort(),
    [allRows],
  );

  const skbBase = useMemo(() => filterRows(allRows, filters, fav, 'skb'), [allRows, filters, fav]);
  const skbCounts = useMemo(() => {
    let cat = 0;
    let mix = 0;
    for (const r of skbBase) {
      if (r._skb === 'cat') cat++;
      else mix++;
    }
    return { all: skbBase.length, cat, mix };
  }, [skbBase]);

  const sorted = useMemo(() => sortRows(filteredRows, filters.sort), [filteredRows, filters.sort]);
  const totalPages = Math.max(1, Math.ceil(sorted.length / filters.size));
  const safePage = Math.min(filters.page, totalPages);
  const startIdx = (safePage - 1) * filters.size;
  const pageRows = sorted.slice(startIdx, startIdx + filters.size);

  const activeChips: { key: keyof FilterState; label: string }[] = [];
  if (filters.q) activeChips.push({ key: 'q', label: `Cari: "${filters.q}"` });
  if (filters.pend) activeChips.push({ key: 'pend', label: `Pendidikan: ${filters.pend === 'KEDUANYA' ? 'Keduanya' : filters.pend}` });
  if (filters.inst) activeChips.push({ key: 'inst', label: `Instansi: ${shortInst(filters.inst)}` });
  if (filters.prov) activeChips.push({ key: 'prov', label: `Provinsi: ${filters.prov}` });
  if (filters.kat) activeChips.push({ key: 'kat', label: `Kategori: ${filters.kat}` });
  if (filters.skb) activeChips.push({ key: 'skb', label: `SKB: ${SKB_LABEL[filters.skb]}` });
  if (filters.status) activeChips.push({ key: 'status', label: `Angka: ${filters.status}` });
  if (filters.onlyFav) activeChips.push({ key: 'onlyFav', label: 'Hanya favorit' });

  const clearChip = (key: keyof FilterState) => {
    if (key === 'onlyFav') onUpdateFilters({ onlyFav: false, page: 1 });
    else onUpdateFilters({ [key]: '', page: 1 } as Partial<FilterState>);
  };

  const skbSegValue: SkbFilterKey = filters.skb === '' ? 'all' : filters.skb;

  return (
    <div className="space-y-4">
      {/* Filter Card */}
      <section className="cb-pane p-4 sm:p-5">
        {/* SKB Quick Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--cb-line)] pb-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-bold text-[var(--cb-muted)]">Tipe SKB:</span>
            <div className="max-w-full overflow-x-auto">
              <Segmented
                items={SKB_SEGMENT_ITEMS}
                value={skbSegValue}
                onChange={(v) => onUpdateFilters({ skb: v === 'all' ? '' : v, page: 1 })}
                label="Filter tipe SKB"
                counts={skbCounts}
              />
            </div>
          </div>
          <span className="hidden text-[11px] font-medium text-[var(--cb-faint)] sm:inline">
            Full CAT = 100% CAT BKN · Campuran = CAT + Non-CAT
          </span>
        </div>

        {/* Primary Search & Quick Toggle */}
        <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--cb-faint)]" />
            <input
              type="search"
              value={filters.q}
              onChange={(e) => onUpdateFilters({ q: e.target.value, page: 1 })}
              placeholder="Cari jabatan, instansi, lokasi..."
              aria-label="Cari formasi"
              className="cb-input !pl-9"
            />
          </div>

          <select
            aria-label="Instansi"
            value={filters.inst}
            onChange={(e) => onUpdateFilters({ inst: e.target.value, page: 1 })}
            className="cb-input font-medium lg:col-span-3"
          >
            <option value="">Instansi: Semua (19)</option>
            {instOptions.map((o) => (
              <option key={o} value={o}>
                {shortInst(o)}
              </option>
            ))}
          </select>

          <select
            aria-label="Provinsi"
            value={filters.prov}
            onChange={(e) => onUpdateFilters({ prov: e.target.value, page: 1 })}
            className="cb-input font-medium lg:col-span-3"
          >
            <option value="">Provinsi: Semua</option>
            {provOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2 lg:col-span-2">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              aria-expanded={showAdvanced}
              className={`cb-btn flex-1 ${
                showAdvanced
                  ? '!bg-[var(--cb-primary-soft)] !text-[var(--cb-primary-ink)] !shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cb-primary)_30%,transparent)]'
                  : ''
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filter
            </button>
            <button
              type="button"
              onClick={onResetFilters}
              aria-label="Reset semua filter"
              title="Reset semua filter"
              className="cb-btn !w-9 !px-0"
            >
              <RotateCcw className="h-4 w-4 text-[var(--cb-muted)]" />
            </button>
          </div>
        </div>

        {/* Advanced Filter Row */}
        {showAdvanced && (
          <div className="mt-3 grid gap-2.5 border-t border-[var(--cb-line)] pt-3 sm:grid-cols-2 lg:grid-cols-6">
            <select
              aria-label="Pendidikan"
              value={filters.pend}
              onChange={(e) => onUpdateFilters({ pend: e.target.value, page: 1 })}
              className="cb-input font-medium"
            >
              <option value="">Pendidikan: Semua</option>
              <option value="S-1 TEKNIK INFORMATIKA">S-1 TEKNIK INFORMATIKA</option>
              <option value="S-1 INFORMATIKA">S-1 INFORMATIKA</option>
              <option value="KEDUANYA">Keduanya</option>
            </select>

            <select
              aria-label="Kategori jurusan"
              value={filters.kat}
              onChange={(e) => onUpdateFilters({ kat: e.target.value, page: 1 })}
              className="cb-input font-medium"
            >
              <option value="">Kategori: Semua</option>
              <option value="Khusus TI">Khusus TI</option>
              <option value="Semi-Lintas">Semi-Lintas</option>
              <option value="Lintas Umum">Lintas Umum</option>
            </select>

            <select
              aria-label="Status angka"
              value={filters.status}
              onChange={(e) =>
                onUpdateFilters({ status: e.target.value as FilterState['status'], page: 1 })
              }
              className="cb-input font-medium"
            >
              <option value="">Angka: Semua</option>
              <option value="Aktual">Aktual</option>
              <option value="Estimasi">Estimasi</option>
            </select>

            <select
              aria-label="Urutkan"
              value={filters.sort}
              onChange={(e) => onUpdateFilters({ sort: e.target.value as SortKey, page: 1 })}
              className="cb-input font-medium"
            >
              <option value="peluang">Urut: Peluang tertinggi</option>
              <option value="rasio">Urut: Rasio terlonggar</option>
              <option value="kebutuhan">Urut: Kursi terbanyak</option>
              <option value="gaji">Urut: Gaji tertinggi</option>
              <option value="jurusan">Urut: Pesaing tersedikit</option>
            </select>

            <select
              aria-label="Baris per halaman"
              value={filters.size}
              onChange={(e) => onUpdateFilters({ size: Number(e.target.value), page: 1 })}
              className="cb-input font-medium"
            >
              <option value={25}>25 / halaman</option>
              <option value={50}>50 / halaman</option>
            </select>

            <label className="flex h-[38px] cursor-pointer items-center gap-2 rounded-[14px] bg-[var(--cb-glass-2)] px-3 text-xs font-semibold text-[var(--cb-text)] shadow-[inset_0_0_0_1px_var(--cb-line-2)]">
              <input
                type="checkbox"
                checked={filters.onlyFav}
                onChange={(e) => onUpdateFilters({ onlyFav: e.target.checked, page: 1 })}
                className="h-4 w-4 rounded accent-[var(--cb-primary)]"
              />
              Hanya favorit
            </label>
          </div>
        )}

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-semibold text-[var(--cb-faint)]">Filter aktif:</span>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => clearChip(chip.key)}
                aria-label={`Hapus filter ${chip.label}`}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-primary-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--cb-primary-ink)] transition-opacity hover:opacity-85"
              >
                {chip.label}
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs font-medium text-[var(--cb-muted)]">
          <span>
            Menampilkan{' '}
            <strong className="tabular-nums text-[var(--cb-text)]">
              {sorted.length ? startIdx + 1 : 0}–{Math.min(startIdx + filters.size, sorted.length)}
            </strong>{' '}
            dari <strong className="tabular-nums text-[var(--cb-text)]">{fmtN(sorted.length)}</strong> formasi · basis{' '}
            <span className="font-semibold text-[var(--cb-text)]">{BASIS_LABEL[basis]}</span>
          </span>
          <button
            type="button"
            onClick={onOpenFormula}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-primary-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--cb-primary-ink)] transition-opacity hover:opacity-85"
          >
            <Info className="h-3 w-3" />
            Aktual vs Estimasi?
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.json,text/csv,application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportFile(f);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="cb-btn cb-btn-sm"
          >
            <Upload className="h-3.5 w-3.5 text-[var(--cb-muted)]" />
            Import CSV/JSON
          </button>
          <button
            type="button"
            onClick={onExportBackup}
            className="cb-btn cb-btn-sm"
          >
            <Download className="h-3.5 w-3.5 text-[var(--cb-muted)]" />
            Backup
          </button>
        </div>
      </div>

      {/* Desktop Table View */}
      <section className="cb-pane hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--cb-line)] bg-[var(--cb-well)] text-[11px] font-bold uppercase tracking-wider text-[var(--cb-muted)]">
                <th className="w-10 px-3 py-3 text-center">
                  <span className="sr-only">Aksi</span>
                </th>
                <th className="px-3 py-3">Jabatan / Instansi</th>
                <th className="px-3 py-3">Lokasi</th>
                <th className="px-3 py-3 text-right">Kursi</th>
                <th className="px-3 py-3 text-right">Jurusan</th>
                <th className="px-3 py-3 text-right">Gaji Maks</th>
                <th className="px-3 py-3">Pelamar Aktual</th>
                <th className="px-3 py-3 text-right">Rasio</th>
                <th className="px-3 py-3">Peluang</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--cb-line)]">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-sm text-[var(--cb-muted)]">
                    Tidak ada formasi yang cocok dengan filter aktif.
                  </td>
                </tr>
              ) : (
                pageRows.map((r) => {
                  const isFav = !!fav[r.id];
                  const isCmp = cmp.includes(r.id);
                  const locShort =
                    (r.provinsi === 'Wilayah tidak disebutkan'
                      ? ''
                      : `${r.provinsi}${r.kabkota ? `, ${r.kabkota}` : ''} · `) +
                    r.lokasi.split('|').slice(-2).join(' | ').slice(0, 82);

                  return (
                    <tr key={r.id} className="cb-row">
                      <td className="px-2 py-3 text-center align-top">
                        <div className="flex flex-col items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onToggleFav(r.id)}
                            aria-label={isFav ? 'Hapus dari favorit' : 'Tambah ke favorit'}
                            className={`rounded-lg p-1 transition-colors ${
                              isFav
                                ? 'bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]'
                                : 'text-[var(--cb-faint)] hover:bg-[var(--cb-warn-soft)] hover:text-[var(--cb-warn)]'
                            }`}
                          >
                            <Star className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleCmp(r.id)}
                            aria-label={isCmp ? 'Hapus dari perbandingan' : 'Tambah ke perbandingan'}
                            title={isCmp ? 'Di perbandingan' : 'Bandingkan'}
                            className={`rounded-lg p-1 transition-colors ${
                              isCmp
                                ? 'bg-[var(--cb-primary-soft)] text-[var(--cb-primary-ink)]'
                                : 'text-[var(--cb-faint)] hover:bg-[var(--cb-primary-soft)] hover:text-[var(--cb-primary-ink)]'
                            }`}
                          >
                            <Columns2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="max-w-[290px] px-3 py-3 align-top">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(r.id)}
                          className="text-left text-sm font-bold leading-snug text-[var(--cb-text)] transition-colors hover:text-[var(--cb-primary)]"
                        >
                          {r.jabatan}
                        </button>
                        <div className="mt-1 text-xs text-[var(--cb-muted)]">{shortInst(r.instansi)}</div>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          <KategoriPill kategori={r.kategori} />
                          <SkbPill tipe={r._skb} />
                        </div>
                      </td>
                      <td className="max-w-[210px] px-3 py-3 align-top text-xs leading-relaxed text-[var(--cb-muted)]">
                        {locShort}
                      </td>
                      <td className="px-3 py-3 text-right align-top font-mono text-xs font-bold tabular-nums text-[var(--cb-text)]">
                        {r.kebutuhan}
                      </td>
                      <td className="px-3 py-3 text-right align-top font-mono text-xs tabular-nums text-[var(--cb-muted)]">
                        {r.totalJurusanPesaing}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right align-top font-mono text-xs tabular-nums text-[var(--cb-muted)]">
                        {rp(r.gajiMax)}
                      </td>
                      <td className="px-3 py-3 align-top">
                        <input
                          type="number"
                          min={0}
                          value={r._c.aktual && r._c.pelamar ? r._c.pelamar : ''}
                          onChange={(e) => onSetActual(r.id, e.target.value)}
                          placeholder="isi..."
                          aria-label={`Pelamar aktual untuk ${r.jabatan}`}
                          className="cb-input !h-8 !w-20 !rounded-xl !px-2 font-mono !text-xs"
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right align-top">
                        <div className="flex flex-col items-end gap-1">
                          <RatioBadge ratio={r._c.ratio} />
                          <StatusBadge aktual={r._c.aktual} />
                        </div>
                      </td>
                      <td className="px-3 py-3 align-top">
                        <ProbBar calc={r._c} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mobile Card List (< md) */}
      <section className="space-y-3 md:hidden">
        {pageRows.length === 0 ? (
          <div className="cb-pane p-8 text-center text-sm text-[var(--cb-muted)]">
            Tidak ada formasi yang cocok dengan filter aktif.
          </div>
        ) : (
          pageRows.map((r) => {
            const isFav = !!fav[r.id];
            const isCmp = cmp.includes(r.id);
            return (
              <article key={r.id} className="cb-pane p-4">
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(r.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <h4 className="text-sm font-extrabold leading-snug text-[var(--cb-text)]">
                      {r.jabatan}
                    </h4>
                    <p className="mt-0.5 text-xs text-[var(--cb-muted)]">{shortInst(r.instansi)}</p>
                  </button>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleFav(r.id)}
                      aria-label={isFav ? 'Hapus dari favorit' : 'Tambah ke favorit'}
                      className={`rounded-full p-1.5 transition-colors ${
                        isFav
                          ? 'bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]'
                          : 'text-[var(--cb-faint)] hover:bg-[var(--cb-well)]'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleCmp(r.id)}
                      aria-label={isCmp ? 'Hapus dari perbandingan' : 'Bandingkan'}
                      className={`rounded-full p-1.5 transition-colors ${
                        isCmp
                          ? 'bg-[var(--cb-primary-soft)] text-[var(--cb-primary-ink)]'
                          : 'text-[var(--cb-faint)] hover:bg-[var(--cb-well)]'
                      }`}
                    >
                      <Columns2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <KategoriPill kategori={r.kategori} />
                  <SkbPill tipe={r._skb} />
                  <StatusBadge aktual={r._c.aktual} />
                </div>

                <div className="cb-subcard mt-3 grid grid-cols-3 gap-2 p-2.5 text-center">
                  <div>
                    <div className="text-[10px] text-[var(--cb-faint)]">Kursi</div>
                    <div className="font-mono text-xs font-bold text-[var(--cb-text)]">{r.kebutuhan}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[var(--cb-faint)]">Pesaing</div>
                    <div className="font-mono text-xs font-bold text-[var(--cb-text)]">
                      {r.totalJurusanPesaing} jur
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[var(--cb-faint)]">Gaji Maks</div>
                    <div className="font-mono text-[11px] font-bold text-[var(--cb-text)]">
                      {rp(r.gajiMax)}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <RatioBadge ratio={r._c.ratio} />
                    <ProbBar calc={r._c} />
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDetail(r.id)}
                    className="cb-btn-ink cb-btn-sm"
                  >
                    Detail
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onUpdateFilters({ page: 1 })}
            aria-label="Halaman pertama"
            className="cb-btn cb-btn-sm !w-9 !px-0"
          >
            <ChevronsLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onUpdateFilters({ page: safePage - 1 })}
            className="cb-btn cb-btn-sm"
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </button>
          <span className="px-3 font-mono text-xs font-semibold tabular-nums text-[var(--cb-muted)]">
            Hal. {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onUpdateFilters({ page: safePage + 1 })}
            className="cb-btn cb-btn-sm"
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onUpdateFilters({ page: totalPages })}
            aria-label="Halaman terakhir"
            className="cb-btn cb-btn-sm !w-9 !px-0"
          >
            <ChevronsRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
