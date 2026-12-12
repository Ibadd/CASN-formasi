import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  Calculator,
  Check,
  ChevronDown,
  FileText,
  GraduationCap,
  Info,
  Lock,
  Search,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import {
  GAJI_POKOK_III_A_MKG_0,
  POTONGAN_REF,
  TUKIN_BY_INSTANSI,
  TUNJANGAN_KELUARGA_REF,
  TUNJANGAN_PANGAN_PER_JIWA,
  UANG_MAKAN_GOL_III_PER_HARI,
} from '../data/gaji-referensi';
import { calculateGaji, fmtRupiah, resolveJabatanKelas } from '../lib/gaji';
import type { AnnotatedRow, InstansiStat } from '../types';

interface SearchOption {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
  badgeTone?: 'emerald' | 'amber' | 'slate';
}

function SearchableSelect({
  id,
  label,
  placeholder,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  options: SearchOption[];
  onChange: (val: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const selected = options.find((o) => o.value === value) ?? null;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.sublabel && o.sublabel.toLowerCase().includes(q)),
    );
  }, [options, query]);

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
      >
        {label}
      </label>
      <button
        id={id}
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => {
          setOpen((prev) => !prev);
          setQuery('');
          window.setTimeout(() => inputRef.current?.focus(), 20);
        }}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-xs font-semibold text-slate-900 shadow-2xs transition-colors hover:border-blue-300 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:border-blue-600"
      >
        <span className="min-w-0 flex-1 truncate">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 left-0 z-30 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2 dark:border-slate-800">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Cari ${label.toLowerCase()}...`}
              className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
            />
          </div>
          <ul
            role="listbox"
            className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-3 text-center text-xs text-slate-500 dark:text-slate-400">
                Tidak ada hasil untuk &ldquo;{query}&rdquo;
              </li>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                      }}
                      className={`flex w-full items-start justify-between gap-2 px-3 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'bg-blue-50/80 text-blue-900 dark:bg-blue-950/60 dark:text-blue-200'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          <span className="truncate">{opt.label}</span>
                        </div>
                        {opt.sublabel && (
                          <div className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {opt.sublabel}
                          </div>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {opt.badge && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              opt.badgeTone === 'emerald'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                                : opt.badgeTone === 'amber'
                                  ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
                                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {opt.badge}
                          </span>
                        )}
                        {isSelected && <Check className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />}
                      </div>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

interface JabatanGroup {
  jabatan: string;
  kebutuhan: number;
  formasiCount: number;
  gajiMin: number | null;
  gajiMax: number | null;
  prodiList: string[];
}

export function GajiPage({
  rows,
  instansiStats,
}: {
  rows: AnnotatedRow[];
  instansiStats: InstansiStat[];
}) {
  // Urutkan instansi dari kebutuhanTI terbanyak sesuai spec
  const sortedInstansi = useMemo(
    () => [...instansiStats].sort((a, b) => b.kebutuhanTI - a.kebutuhanTI),
    [instansiStats],
  );

  // Langkah 1: Keluarga & Pendidikan
  const [menikah, setMenikah] = useState(false);
  const [jumlahAnak, setJumlahAnak] = useState(0);

  // Langkah 2: Formasi
  const [selectedInstansi, setSelectedInstansi] = useState<string>(
    () => sortedInstansi[0]?.instansi ?? '',
  );

  // Daftar jabatan untuk instansi terpilih
  const jabatanGroups = useMemo<JabatanGroup[]>(() => {
    const map = new Map<string, JabatanGroup>();
    for (const r of rows) {
      if (r.instansi !== selectedInstansi) continue;
      const existing = map.get(r.jabatan);
      if (!existing) {
        map.set(r.jabatan, {
          jabatan: r.jabatan,
          kebutuhan: r.kebutuhan,
          formasiCount: 1,
          gajiMin: r.gajiMin > 0 ? r.gajiMin : null,
          gajiMax: r.gajiMax > 0 ? r.gajiMax : null,
          prodiList: [...(r.daftarJurusanLengkap || [])],
        });
      } else {
        existing.kebutuhan += r.kebutuhan;
        existing.formasiCount += 1;
        if (r.gajiMin > 0) {
          existing.gajiMin =
            existing.gajiMin === null ? r.gajiMin : Math.min(existing.gajiMin, r.gajiMin);
        }
        if (r.gajiMax > 0) {
          existing.gajiMax =
            existing.gajiMax === null ? r.gajiMax : Math.max(existing.gajiMax, r.gajiMax);
        }
      }
    }
    return [...map.values()].sort((a, b) => b.kebutuhan - a.kebutuhan);
  }, [rows, selectedInstansi]);

  const [selectedJabatan, setSelectedJabatan] = useState<string>('');
  const [programStudi, setProgramStudi] = useState<string>('');

  // Pastikan jabatan selalu sinkron saat instansi berubah
  const activeJabatanGroup = useMemo(() => {
    if (jabatanGroups.length === 0) return null;
    return jabatanGroups.find((g) => g.jabatan === selectedJabatan) ?? jabatanGroups[0];
  }, [jabatanGroups, selectedJabatan]);

  const activeJabatan = activeJabatanGroup?.jabatan ?? '';

  // Langkah 3: Parameter
  const [hariMakan, setHariMakan] = useState(22);
  const [tahun, setTahun] = useState(2026);
  const [tunjanganLain, setTunjanganLain] = useState(0);

  const instansiOptions = useMemo<SearchOption[]>(() => {
    return sortedInstansi.map((st) => {
      const ref = TUKIN_BY_INSTANSI[st.instansi];
      const hasTukin =
        ref !== undefined &&
        Object.values(ref.kelas).some((v) => typeof v === 'number' && v > 0);
      return {
        value: st.instansi,
        label: st.instansi,
        sublabel: `${st.kebutuhanTI.toLocaleString('id-ID')} kebutuhan TI · ${st.formasiTI} formasi`,
        badge: hasTukin ? 'Data Tukin' : 'Rentang SSCASN',
        badgeTone: hasTukin ? 'emerald' : 'amber',
      };
    });
  }, [sortedInstansi]);

  const jabatanOptions = useMemo<SearchOption[]>(() => {
    return jabatanGroups.map((g) => {
      const rule = resolveJabatanKelas(g.jabatan);
      return {
        value: g.jabatan,
        label: g.jabatan,
        sublabel: `${g.kebutuhan.toLocaleString('id-ID')} kebutuhan · ${g.formasiCount} formasi`,
        badge: rule ? `Kelas ${rule.kelasJabatan}` : 'Belum dipetakan',
        badgeTone: rule ? 'slate' : 'amber',
      };
    });
  }, [jabatanGroups]);

  const result = useMemo(
    () =>
      calculateGaji({
        instansi: selectedInstansi,
        jabatan: activeJabatan,
        menikah,
        jumlahAnak,
        hariMakan,
        tahun,
        tunjanganLain,
        fallbackGajiMin: activeJabatanGroup?.gajiMin ?? null,
        fallbackGajiMax: activeJabatanGroup?.gajiMax ?? null,
      }),
    [
      selectedInstansi,
      activeJabatan,
      menikah,
      jumlahAnak,
      hariMakan,
      tahun,
      tunjanganLain,
      activeJabatanGroup,
    ],
  );

  // Komposisi bar untuk mode tukin
  const composition = useMemo(() => {
    if (result.mode !== 'tukin') return [];
    const c = result.cpns;
    const total = Math.max(1, c.penghasilanKotor);
    const items = [
      {
        id: 'gapok',
        label: 'Gaji Pokok (80%)',
        value: c.gajiPokok,
        pct: (c.gajiPokok / total) * 100,
        color: 'bg-blue-600',
        dot: 'bg-blue-600',
      },
      {
        id: 'tukin',
        label: 'Tukin (80%)',
        value: c.tukin,
        pct: (c.tukin / total) * 100,
        color: 'bg-emerald-500',
        dot: 'bg-emerald-500',
      },
      {
        id: 'makan',
        label: 'Uang Makan',
        value: c.uangMakan,
        pct: (c.uangMakan / total) * 100,
        color: 'bg-amber-500',
        dot: 'bg-amber-500',
      },
      {
        id: 'keluarga_pangan',
        label: 'Keluarga & Pangan',
        value: c.tunjanganKeluarga + c.tunjanganPangan,
        pct: ((c.tunjanganKeluarga + c.tunjanganPangan) / total) * 100,
        color: 'bg-indigo-500',
        dot: 'bg-indigo-500',
      },
    ];
    if (c.tunjanganLain > 0) {
      items.push({
        id: 'lain',
        label: 'Tunjangan Lain',
        value: c.tunjanganLain,
        pct: (c.tunjanganLain / total) * 100,
        color: 'bg-slate-500',
        dot: 'bg-slate-500',
      });
    }
    return items;
  }, [result]);

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-200/70 dark:bg-blue-950/70 dark:text-blue-400 dark:ring-blue-800/70">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Kalkulator Estimasi Gaji CPNS (80%) &amp; PNS (100%)
                </h2>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/70">
                  Estimasi
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Hitung perkiraan penghasilan bersih bulanan berdasarkan Tukin/TPP resmi per instansi (bukan
                sekadar rentang iklan), lengkap dengan potongan wajib dan proyeksi saat diangkat PNS 100%.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
              <Lock className="h-3 w-3 text-slate-400" />
              S-1 · Gol. III/a (MKG 0)
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
              Zona Default
            </span>
          </div>
        </div>
      </section>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT: 3-Step Input Form */}
        <div className="space-y-4 lg:col-span-5">
          {/* Langkah 1: Keluarga & Pendidikan */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 font-mono text-xs font-bold text-white">
                1
              </span>
              <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Keluarga &amp; Pendidikan
              </h3>
            </div>

            <div className="mt-4 space-y-4">
              {/* Status Menikah */}
              <div>
                <span className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Status Pernikahan
                </span>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Status pernikahan">
                  <button
                    type="button"
                    aria-pressed={!menikah}
                    onClick={() => setMenikah(false)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                      !menikah
                        ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300'
                    }`}
                  >
                    Belum Menikah
                  </button>
                  <button
                    type="button"
                    aria-pressed={menikah}
                    onClick={() => setMenikah(true)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                      menikah
                        ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300'
                    }`}
                  >
                    Menikah (+10%)
                  </button>
                </div>
              </div>

              {/* Jumlah Anak */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Jumlah Anak Tanggungan
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Maks. 2 anak (+2%/anak)
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label="Jumlah anak">
                  {[0, 1, 2].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={jumlahAnak === n}
                      onClick={() => setJumlahAnak(n)}
                      className={`rounded-xl border px-3 py-2 font-mono text-xs font-bold transition-all ${
                        jumlahAnak === n
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300'
                      }`}
                    >
                      {n} Anak
                    </button>
                  ))}
                </div>
              </div>

              {/* Pendidikan (terkunci S-1) */}
              <div>
                <span className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Pendidikan
                </span>
                <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
                  <span className="inline-flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-slate-400" />
                    S-1 / D-IV (Golongan III/a)
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                    <Lock className="h-3 w-3" />
                    Terkunci
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Langkah 2: Formasi */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 font-mono text-xs font-bold text-white">
                2
              </span>
              <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Pilih Formasi
              </h3>
            </div>

            <div className="mt-4 space-y-4">
              <SearchableSelect
                id="gaji-instansi"
                label="Instansi"
                placeholder="Pilih instansi..."
                value={selectedInstansi}
                options={instansiOptions}
                onChange={(val) => {
                  setSelectedInstansi(val);
                  setSelectedJabatan('');
                  setProgramStudi('');
                }}
              />

              <SearchableSelect
                id="gaji-jabatan"
                label="Jabatan"
                placeholder="Pilih jabatan..."
                value={activeJabatan}
                options={jabatanOptions}
                onChange={(val) => {
                  setSelectedJabatan(val);
                  setProgramStudi('');
                }}
              />

              {/* Program Studi (opsional, info saja) */}
              <div>
                <label
                  htmlFor="gaji-prodi"
                  className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  <span>Program Studi</span>
                  <span className="font-normal text-[11px] text-slate-400">Opsional (info saja)</span>
                </label>
                <input
                  id="gaji-prodi"
                  type="text"
                  list="gaji-prodi-list"
                  value={programStudi}
                  onChange={(e) => setProgramStudi(e.target.value)}
                  placeholder="Mis. S-1 Teknik Informatika / Ilmu Komputer"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
                />
                {activeJabatanGroup && activeJabatanGroup.prodiList.length > 0 && (
                  <datalist id="gaji-prodi-list">
                    {activeJabatanGroup.prodiList.slice(0, 25).map((p) => (
                      <option key={p} value={p} />
                    ))}
                  </datalist>
                )}
              </div>

              {/* Ringkasan otomatis Golongan & Masa Kerja */}
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-[11px] dark:bg-slate-800/60">
                <div>
                  <span className="block text-slate-500 dark:text-slate-400">Golongan Awal</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    III/a · MKG 0 thn
                  </span>
                </div>
                <div>
                  <span className="block text-slate-500 dark:text-slate-400">Wilayah / Zona</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    Default (tanpa tunj.)
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Langkah 3: Parameter */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 font-mono text-xs font-bold text-white">
                3
              </span>
              <SlidersHorizontal className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Parameter Perhitungan
              </h3>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="gaji-hari-makan"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  Hari Uang Makan / Bln
                </label>
                <input
                  id="gaji-hari-makan"
                  type="number"
                  min={0}
                  max={31}
                  value={hariMakan}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    setHariMakan(Number.isFinite(v) ? Math.max(0, Math.min(31, v)) : 0);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
                />
                <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                  Tarif {fmtRupiah(UANG_MAKAN_GOL_III_PER_HARI.nilai)}/hari
                </p>
              </div>

              <div>
                <label
                  htmlFor="gaji-tahun"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  Tahun Perhitungan
                </label>
                <select
                  id="gaji-tahun"
                  value={tahun}
                  onChange={(e) => setTahun(parseInt(e.target.value, 10))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
                >
                  <option value={2026}>2026</option>
                  <option value={2025}>2025</option>
                  <option value={2027}>2027</option>
                </select>
                <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                  Acuan PP 5/2024 &amp; PMK 32/2025
                </p>
              </div>
            </div>

            <div className="mt-3">
              <label
                htmlFor="gaji-tunj-lain"
                className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                <span>Tunjangan Lain (Rp/bulan)</span>
                <span className="font-normal text-[11px] text-slate-400">Opsional</span>
              </label>
              <input
                id="gaji-tunj-lain"
                type="number"
                min={0}
                step={50000}
                value={tunjanganLain}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  setTunjanganLain(Number.isFinite(v) && v >= 0 ? v : 0);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
              />
            </div>
          </section>
        </div>

        {/* RIGHT: Output Panel */}
        <div className="space-y-5 lg:col-span-7">
          {result.mode === 'fallback' ? (
            /* FALLBACK MODE: Alert kuning + rentang gajiMin-gajiMax */
            <section className="rounded-2xl border border-amber-300 bg-amber-50/90 p-5 shadow-2xs dark:border-amber-800/80 dark:bg-amber-950/40">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold text-amber-950 dark:text-amber-200">
                      Data Tukin Instansi Belum Tersedia / Belum Terverifikasi
                    </h3>
                    <span className="rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-900/80 dark:text-amber-200">
                      Mode Rentang Perkiraan
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
                    Hasil di bawah ini berupa <strong>rentang perkiraan</strong> dari pengumuman formasi
                    SSCASN ({selectedInstansi} — {activeJabatan}). {result.alasan}
                  </p>

                  <div className="mt-4 rounded-xl border border-amber-200 bg-white p-4 dark:border-amber-800/60 dark:bg-slate-900">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Rentang Penghasilan Pengumuman SSCASN
                    </span>
                    <div className="mt-1 font-mono text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                      {result.gajiMin && result.gajiMax
                        ? `${fmtRupiah(result.gajiMin)} – ${fmtRupiah(result.gajiMax)}`
                        : result.gajiMin
                          ? fmtRupiah(result.gajiMin)
                          : 'Data rentang belum tersedia'}
                    </div>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                      Rincian komponen (gaji pokok, tunjangan keluarga/pangan, uang makan, Tukin, serta
                      potongan IWP &amp; BPJS) <strong>tidak tersedia</strong> pada mode fallback ini.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            /* TUKIN MODE */
            <>
              {/* Hero Card: Perkiraan Gaji Bersih CPNS */}
              <section className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-600 to-indigo-700 p-5 text-white shadow-sm dark:border-blue-800/80">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold">
                    Perkiraan Gaji Bersih CPNS (80%) · {tahun}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold">
                    Kelas Jabatan {result.kelasJabatan} · Estimasi (Keyakinan{' '}
                    {result.tukinRef.keyakinan === 'tinggi' ? 'Tinggi' : 'Sedang'})
                  </span>
                </div>

                <div className="mt-3 font-mono text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {fmtRupiah(result.cpns.gajiBersih)}
                  <span className="ml-1.5 font-sans text-xs font-semibold text-blue-100">/ bulan</span>
                </div>

                <p className="mt-2 text-xs text-blue-100">
                  {selectedInstansi} · <strong>{activeJabatan}</strong>
                  {programStudi.trim() ? ` · ${programStudi.trim()}` : ''}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/15 pt-3 text-xs">
                  <div>
                    <span className="block text-[10px] text-blue-200">Penghasilan Kotor</span>
                    <span className="font-mono font-bold">{fmtRupiah(result.cpns.penghasilanKotor)}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-blue-200">Total Potongan</span>
                    <span className="font-mono font-bold text-rose-200">
                      -{fmtRupiah(result.cpns.totalPotongan)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-blue-200">Tukin CPNS (80%)</span>
                    <span className="font-mono font-bold text-emerald-200">
                      {fmtRupiah(result.cpns.tukin)}
                    </span>
                  </div>
                </div>
              </section>

              {/* Catatan keyakinan / kelas jabatan pelaksana bila relevan */}
              {(result.tukinRef.keyakinan !== 'tinggi' ||
                result.jabatanRule.kategoriJabatan === 'Pelaksana S-1') && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/90 bg-amber-50/70 px-4 py-3 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div className="space-y-1">
                    {result.tukinRef.keyakinan !== 'tinggi' && (
                      <p>
                        <strong>Catatan Tukin ({result.tukinRef.dasarHukum}):</strong>{' '}
                        {result.tukinRef.catatan ||
                          'Data Tukin berkeyakinan sedang dan bersifat estimasi.'}
                      </p>
                    )}
                    {result.jabatanRule.kategoriJabatan === 'Pelaksana S-1' && (
                      <p>
                        <strong>Catatan Kelas Jabatan:</strong> {activeJabatan} dipetakan sebagai{' '}
                        <strong>Kelas Jabatan {result.kelasJabatan}</strong> (jabatan pelaksana S-1
                        sesuai KepmenPANRB 11/2024). Penetapan aktual mengikuti Permen kelas jabatan
                        masing-masing instansi.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Bar Komposisi */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Komposisi Penghasilan Kotor CPNS
                </h3>
                <div
                  className="mt-3 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                  role="img"
                  aria-label="Grafik komposisi penghasilan kotor CPNS"
                >
                  {composition.map((item) => (
                    <div
                      key={item.id}
                      className={`${item.color} h-full transition-all duration-300`}
                      style={{ width: `${Math.max(1, item.pct).toFixed(2)}%` }}
                      title={`${item.label}: ${fmtRupiah(item.value)} (${item.pct.toFixed(1)}%)`}
                    />
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {composition.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        <span className={`h-2 w-2 shrink-0 rounded-full ${item.dot}`} />
                        <span className="truncate">{item.label}</span>
                      </div>
                      <div className="mt-1 font-mono text-xs font-extrabold text-slate-900 dark:text-white">
                        {fmtRupiah(item.value)}
                      </div>
                      <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {item.pct.toFixed(1)}%
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Tabel Rincian Penghasilan & Potongan */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Rincian Penghasilan &amp; Potongan per Bulan
                </h3>
                <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
                      <tr>
                        <th className="px-3.5 py-2.5 font-semibold">Komponen</th>
                        <th className="px-3.5 py-2.5 text-right font-semibold">CPNS (80%)</th>
                        <th className="px-3.5 py-2.5 text-right font-semibold">PNS (100%)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      <tr className="bg-slate-50/50 dark:bg-slate-800/30">
                        <td
                          colSpan={3}
                          className="px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                        >
                          Penghasilan Kotor
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                          Gaji Pokok (Gol. III/a MKG 0)
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {fmtRupiah(result.cpns.gajiPokok)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-slate-600 dark:text-slate-400">
                          {fmtRupiah(result.pns.gajiPokok)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                          Tunjangan Pasangan ({menikah ? '10%' : '0%'})
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {fmtRupiah(result.cpns.tunjanganPasangan)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-slate-600 dark:text-slate-400">
                          {fmtRupiah(result.pns.tunjanganPasangan)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                          Tunjangan Anak ({jumlahAnak} anak × 2%)
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {fmtRupiah(result.cpns.tunjanganAnak)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-slate-600 dark:text-slate-400">
                          {fmtRupiah(result.pns.tunjanganAnak)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                          Tunjangan Pangan / Beras ({result.jumlahJiwaPangan} jiwa)
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {fmtRupiah(result.cpns.tunjanganPangan)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-slate-600 dark:text-slate-400">
                          {fmtRupiah(result.pns.tunjanganPangan)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                          Uang Makan ({hariMakan} hari × {fmtRupiah(UANG_MAKAN_GOL_III_PER_HARI.nilai)})
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {fmtRupiah(result.cpns.uangMakan)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-slate-600 dark:text-slate-400">
                          {fmtRupiah(result.pns.uangMakan)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                          Tunjangan Kinerja / Tukin (Kelas {result.kelasJabatan})
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                          {fmtRupiah(result.cpns.tukin)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-slate-600 dark:text-slate-400">
                          {fmtRupiah(result.pns.tukin)}
                        </td>
                      </tr>
                      {result.cpns.tunjanganLain > 0 && (
                        <tr>
                          <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                            Tunjangan Lain
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                            {fmtRupiah(result.cpns.tunjanganLain)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono text-slate-600 dark:text-slate-400">
                            {fmtRupiah(result.pns.tunjanganLain)}
                          </td>
                        </tr>
                      )}
                      <tr className="bg-slate-50/90 font-bold dark:bg-slate-800/50">
                        <td className="px-3.5 py-2.5 text-slate-900 dark:text-white">
                          Total Penghasilan Kotor
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-slate-900 dark:text-white">
                          {fmtRupiah(result.cpns.penghasilanKotor)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                          {fmtRupiah(result.pns.penghasilanKotor)}
                        </td>
                      </tr>

                      {/* Potongan */}
                      <tr className="bg-slate-50/50 dark:bg-slate-800/30">
                        <td
                          colSpan={3}
                          className="px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                        >
                          Potongan Wajib (Belum Termasuk PPh 21)
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                          Iuran Pensiun (4,75% × Gapok &amp; Tunj. Keluarga)
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-rose-600 dark:text-rose-400">
                          -{fmtRupiah(result.cpns.potonganPensiun)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-rose-500/80 dark:text-rose-400/80">
                          -{fmtRupiah(result.pns.potonganPensiun)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                          Tabungan Hari Tua / THT (3,25% × Gapok &amp; Tunj. Keluarga)
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-rose-600 dark:text-rose-400">
                          -{fmtRupiah(result.cpns.potonganTht)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-rose-500/80 dark:text-rose-400/80">
                          -{fmtRupiah(result.pns.potonganTht)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                          BPJS Kesehatan (1%, plafon dasar Rp12 jt)
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-rose-600 dark:text-rose-400">
                          -{fmtRupiah(result.cpns.potonganBpjs)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-rose-500/80 dark:text-rose-400/80">
                          -{fmtRupiah(result.pns.potonganBpjs)}
                        </td>
                      </tr>
                      <tr className="bg-rose-50/60 font-bold dark:bg-rose-950/30">
                        <td className="px-3.5 py-2.5 text-rose-900 dark:text-rose-200">
                          Total Potongan
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-rose-700 dark:text-rose-300">
                          -{fmtRupiah(result.cpns.totalPotongan)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-rose-700/80 dark:text-rose-300/80">
                          -{fmtRupiah(result.pns.totalPotongan)}
                        </td>
                      </tr>

                      {/* Gaji Bersih */}
                      <tr className="bg-blue-50/80 font-extrabold dark:bg-blue-950/50">
                        <td className="px-3.5 py-3 text-blue-950 dark:text-blue-100">
                          Perkiraan Gaji Bersih (Take-Home Pay)
                        </td>
                        <td className="px-3.5 py-3 text-right font-mono text-sm text-blue-700 dark:text-blue-300">
                          {fmtRupiah(result.cpns.gajiBersih)}
                        </td>
                        <td className="px-3.5 py-3 text-right font-mono text-sm text-emerald-700 dark:text-emerald-300">
                          {fmtRupiah(result.pns.gajiBersih)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Proyeksi saat jadi PNS 100% */}
              <section className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-5 shadow-2xs dark:border-emerald-900/70 dark:bg-emerald-950/30">
                <div className="flex items-center gap-2">
                  <ArrowUpRight className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                    Proyeksi Saat Diangkat PNS (100%)
                  </h3>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-white p-3.5 shadow-2xs dark:bg-slate-900">
                    <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Gaji Bersih PNS / Bulan
                    </span>
                    <span className="mt-1 block font-mono text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                      {fmtRupiah(result.pns.gajiBersih)}
                    </span>
                  </div>
                  <div className="rounded-xl bg-white p-3.5 shadow-2xs dark:bg-slate-900">
                    <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Selisih Kenaikan / Bulan
                    </span>
                    <span className="mt-1 block font-mono text-base font-extrabold text-slate-900 dark:text-white">
                      +{fmtRupiah(result.selisihBulanan)}
                    </span>
                  </div>
                  <div className="rounded-xl bg-white p-3.5 shadow-2xs dark:bg-slate-900">
                    <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Selisih Kenaikan / Tahun (12 bln)
                    </span>
                    <span className="mt-1 block font-mono text-base font-extrabold text-slate-900 dark:text-white">
                      +{fmtRupiah(result.selisihTahunan)}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-[11px] text-emerald-900/80 dark:text-emerald-300/80">
                  Catatan: proyeksi tahunan (× 12 bulan) <strong>tidak termasuk THR, gaji ke-13, dan pajak PPh 21</strong>.
                </p>
              </section>
            </>
          )}

          {/* Dasar Data & Disclaimer */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Dasar Data &amp; Disclaimer
              </h3>
            </div>
            <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
              Hasil kalkulator ini adalah <strong>estimasi simulasi, bukan slip gaji resmi</strong>. Nilai
              aktual di instansi dapat berbeda karena potongan PPh 21, capaian kinerja, kehadiran, atau
              peraturan internal terbaru.
            </p>
            <ul className="mt-3 space-y-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
              <li>
                <strong>Gaji Pokok:</strong> {GAJI_POKOK_III_A_MKG_0.sumber} (ditetapkan{' '}
                {GAJI_POKOK_III_A_MKG_0.tanggal}).
              </li>
              <li>
                <strong>Tunjangan Keluarga:</strong> {TUNJANGAN_KELUARGA_REF.pasanganPersen.sumber} &amp;{' '}
                {TUNJANGAN_KELUARGA_REF.anakPersenPerAnak.sumber}.
              </li>
              <li>
                <strong>Tunjangan Pangan:</strong> {TUNJANGAN_PANGAN_PER_JIWA.sumber} (ditetapkan{' '}
                {TUNJANGAN_PANGAN_PER_JIWA.tanggal}).
              </li>
              <li>
                <strong>Uang Makan:</strong> {UANG_MAKAN_GOL_III_PER_HARI.sumber} (ditetapkan{' '}
                {UANG_MAKAN_GOL_III_PER_HARI.tanggal}).
              </li>
              <li>
                <strong>Potongan Wajib:</strong> {POTONGAN_REF.iuranPensiun.sumber};{' '}
                {POTONGAN_REF.tht.sumber}; {POTONGAN_REF.bpjsKesehatan.sumber}.
              </li>
              {result.tukinRef && (
                <li>
                  <strong>Tukin {result.tukinRef.instansi}:</strong> {result.tukinRef.dasarHukum}{' '}
                  (aturan {result.tukinRef.tanggalAturan}).
                </li>
              )}
              {result.jabatanRule && (
                <li>
                  <strong>Pemetaan Kelas Jabatan:</strong> {result.jabatanRule.sumber} (
                  {result.jabatanRule.tanggal}).
                </li>
              )}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
