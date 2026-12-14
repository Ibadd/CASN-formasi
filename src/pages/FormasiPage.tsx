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

  const selectCls =
    'rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';

  return (
    <div className="space-y-4">
      {/* Filter Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        {/* SKB Quick Filter Strip */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3.5 dark:border-slate-800">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Tipe SKB:</span>
          {(
            [
              { v: '' as const, label: 'Semua', count: skbCounts.all },
              { v: 'cat' as const, label: 'Full CAT (100%)', count: skbCounts.cat },
              { v: 'mix' as const, label: 'Campuran (CAT + Non-CAT)', count: skbCounts.mix },
            ] as const
          ).map((item) => {
            const on = filters.skb === item.v;
            return (
              <button
                key={item.v || 'all'}
                type="button"
                aria-pressed={on}
                onClick={() => onUpdateFilters({ skb: on && item.v !== '' ? '' : item.v, page: 1 })}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                  on
                    ? item.v === 'cat'
                      ? 'bg-sky-600 text-white shadow-2xs'
                      : item.v === 'mix'
                        ? 'bg-violet-600 text-white shadow-2xs'
                        : 'bg-slate-900 text-white shadow-2xs dark:bg-blue-600'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    on ? 'bg-white/20 text-white' : 'bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {fmtN(item.count)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Primary Search & Quick Toggle */}
        <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="search"
              value={filters.q}
              onChange={(e) => onUpdateFilters({ q: e.target.value, page: 1 })}
              placeholder="Cari jabatan, instansi, lokasi..."
              aria-label="Cari formasi"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
            />
          </div>

          <select
            aria-label="Instansi"
            value={filters.inst}
            onChange={(e) => onUpdateFilters({ inst: e.target.value, page: 1 })}
            className={`${selectCls} lg:col-span-3`}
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
            className={`${selectCls} lg:col-span-3`}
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
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                showAdvanced
                  ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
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
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Advanced Filter Row */}
        {showAdvanced && (
          <div className="mt-3 grid gap-2.5 border-t border-slate-100 pt-3 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-6">
            <select
              aria-label="Pendidikan"
              value={filters.pend}
              onChange={(e) => onUpdateFilters({ pend: e.target.value, page: 1 })}
              className={selectCls}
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
              className={selectCls}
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
              className={selectCls}
            >
              <option value="">Angka: Semua</option>
              <option value="Aktual">Aktual</option>
              <option value="Estimasi">Estimasi</option>
            </select>

            <select
              aria-label="Urutkan"
              value={filters.sort}
              onChange={(e) => onUpdateFilters({ sort: e.target.value as SortKey, page: 1 })}
              className={selectCls}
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
              className={selectCls}
            >
              <option value={25}>25 / halaman</option>
              <option value={50}>50 / halaman</option>
            </select>

            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                checked={filters.onlyFav}
                onChange={(e) => onUpdateFilters({ onlyFav: e.target.checked, page: 1 })}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-900"
              />
              Hanya favorit
            </label>
          </div>
        )}

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Filter aktif:</span>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => clearChip(chip.key)}
                aria-label={`Hapus filter ${chip.label}`}
                className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-200/80 transition-colors hover:bg-blue-100 dark:bg-blue-950/70 dark:text-blue-300 dark:ring-blue-800/80 dark:hover:bg-blue-900/60"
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
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span>
            Menampilkan{' '}
            <strong className="text-slate-900 dark:text-white">
              {sorted.length ? startIdx + 1 : 0}–{Math.min(startIdx + filters.size, sorted.length)}
            </strong>{' '}
            dari <strong className="text-slate-900 dark:text-white">{fmtN(sorted.length)}</strong> formasi · basis{' '}
            <span className="font-semibold text-slate-800 dark:text-slate-200">{BASIS_LABEL[basis]}</span>
          </span>
          <button
            type="button"
            onClick={onOpenFormula}
            className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-200/80 transition-colors hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800/80 dark:hover:bg-blue-900/60"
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Upload className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            Import CSV/JSON
          </button>
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            Backup
          </button>
        </div>
      </div>

      {/* Desktop Table View */}
      <section className="hidden overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900 md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-400">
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
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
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
                    <tr
                      key={r.id}
                      className="transition-colors hover:bg-blue-50/35 dark:hover:bg-slate-800/50"
                    >
                      <td className="px-2 py-3 text-center align-top">
                        <div className="flex flex-col items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onToggleFav(r.id)}
                            aria-label={isFav ? 'Hapus dari favorit' : 'Tambah ke favorit'}
                            className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-amber-50 hover:text-amber-500 dark:text-slate-500 dark:hover:bg-amber-950/60"
                          >
                            <Star className={`h-4 w-4 ${isFav ? 'fill-amber-400 text-amber-500' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleCmp(r.id)}
                            aria-label={isCmp ? 'Hapus dari perbandingan' : 'Tambah ke perbandingan'}
                            title={isCmp ? 'Di perbandingan' : 'Bandingkan'}
                            className={`rounded-lg p-1 transition-colors ${
                              isCmp
                                ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300'
                                : 'text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:text-slate-500 dark:hover:bg-blue-950/50 dark:hover:text-blue-400'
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
                          className="text-left text-sm font-bold leading-snug text-slate-900 transition-colors hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
                        >
                          {r.jabatan}
                        </button>
                        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{shortInst(r.instansi)}</div>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          <KategoriPill kategori={r.kategori} />
                          <SkbPill tipe={r._skb} />
                        </div>
                      </td>
                      <td className="max-w-[210px] px-3 py-3 align-top text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {locShort}
                      </td>
                      <td className="px-3 py-3 text-right align-top font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {r.kebutuhan}
                      </td>
                      <td className="px-3 py-3 text-right align-top font-mono text-xs text-slate-700 dark:text-slate-300">
                        {r.totalJurusanPesaing}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right align-top font-mono text-xs text-slate-700 dark:text-slate-300">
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
                          className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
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
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            Tidak ada formasi yang cocok dengan filter aktif.
          </div>
        ) : (
          pageRows.map((r) => {
            const isFav = !!fav[r.id];
            const isCmp = cmp.includes(r.id);
            return (
              <article
                key={r.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(r.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <h4 className="text-sm font-extrabold leading-snug text-slate-900 dark:text-white">
                      {r.jabatan}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{shortInst(r.instansi)}</p>
                  </button>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleFav(r.id)}
                      aria-label={isFav ? 'Hapus dari favorit' : 'Tambah ke favorit'}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-amber-50 dark:hover:bg-amber-950/60"
                    >
                      <Star className={`h-4 w-4 ${isFav ? 'fill-amber-400 text-amber-500' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleCmp(r.id)}
                      aria-label={isCmp ? 'Hapus dari perbandingan' : 'Bandingkan'}
                      className={`rounded-lg p-1.5 ${
                        isCmp
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300'
                          : 'text-slate-400'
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

                <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center dark:bg-slate-800/70">
                  <div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Kursi</div>
                    <div className="font-mono text-xs font-bold text-slate-900 dark:text-white">{r.kebutuhan}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Pesaing</div>
                    <div className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                      {r.totalJurusanPesaing} jur
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Gaji Maks</div>
                    <div className="font-mono text-[11px] font-bold text-slate-900 dark:text-white">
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
                    className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300"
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
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ChevronsLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onUpdateFilters({ page: safePage - 1 })}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </button>
          <span className="px-3 font-mono text-xs font-semibold text-slate-600 dark:text-slate-400">
            Hal. {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onUpdateFilters({ page: safePage + 1 })}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onUpdateFilters({ page: totalPages })}
            aria-label="Halaman terakhir"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ChevronsRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
