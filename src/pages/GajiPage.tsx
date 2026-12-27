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
import { Segmented } from '../components/CorbelPrimitives';

interface SearchOption {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
  badgeTone?: 'up' | 'warn' | 'muted';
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
        className="mb-1.5 block text-xs font-bold text-[var(--cb-muted)]"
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
        className="cb-input flex items-center justify-between gap-2 text-left text-xs font-semibold"
      >
        <span className="min-w-0 flex-1 truncate">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--cb-faint)] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="cb-float absolute right-0 left-0 z-40 mt-1.5 overflow-hidden rounded-2xl">
          <div className="flex items-center gap-2 border-b border-[var(--cb-line)] px-3 py-2.5">
            <Search className="h-3.5 w-3.5 shrink-0 text-[var(--cb-faint)]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Cari ${label.toLowerCase()}...`}
              className="w-full bg-transparent text-xs text-[var(--cb-text)] placeholder:text-[var(--cb-faint)] focus:outline-none"
            />
          </div>
          <ul
            role="listbox"
            className="max-h-60 divide-y divide-[var(--cb-line)] overflow-y-auto"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-3 text-center text-xs text-[var(--cb-muted)]">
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
                          ? 'bg-[var(--cb-primary-soft)] text-[var(--cb-primary-ink)]'
                          : 'hover:bg-[var(--cb-well)]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          <span className="truncate">{opt.label}</span>
                        </div>
                        {opt.sublabel && (
                          <div className="mt-0.5 truncate text-[11px] text-[var(--cb-muted)]">
                            {opt.sublabel}
                          </div>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {opt.badge && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              opt.badgeTone === 'up'
                                ? 'bg-[var(--cb-up-soft)] text-[var(--cb-up)]'
                                : opt.badgeTone === 'warn'
                                  ? 'bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]'
                                  : 'bg-[var(--cb-well)] text-[var(--cb-muted)]'
                            }`}
                          >
                            {opt.badge}
                          </span>
                        )}
                        {isSelected && <Check className="h-3.5 w-3.5 text-[var(--cb-primary)]" />}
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
        badgeTone: hasTukin ? 'up' : 'warn',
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
        badgeTone: rule ? 'muted' : 'warn',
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
        color: 'bg-[var(--cb-c1)]',
        dot: 'bg-[var(--cb-c1)]',
      },
      {
        id: 'tukin',
        label: 'Tukin (80%)',
        value: c.tukin,
        pct: (c.tukin / total) * 100,
        color: 'bg-[var(--cb-c2)]',
        dot: 'bg-[var(--cb-c2)]',
      },
      {
        id: 'makan',
        label: 'Uang Makan',
        value: c.uangMakan,
        pct: (c.uangMakan / total) * 100,
        color: 'bg-[var(--cb-c3)]',
        dot: 'bg-[var(--cb-c3)]',
      },
      {
        id: 'keluarga_pangan',
        label: 'Keluarga & Pangan',
        value: c.tunjanganKeluarga + c.tunjanganPangan,
        pct: ((c.tunjanganKeluarga + c.tunjanganPangan) / total) * 100,
        color: 'bg-[var(--cb-c5)]',
        dot: 'bg-[var(--cb-c5)]',
      },
    ];
    if (c.tunjanganLain > 0) {
      items.push({
        id: 'lain',
        label: 'Tunjangan Lain',
        value: c.tunjanganLain,
        pct: (c.tunjanganLain / total) * 100,
        color: 'bg-[var(--cb-faint)]',
        dot: 'bg-[var(--cb-faint)]',
      });
    }
    return items;
  }, [result]);

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <section className="cb-pane p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--cb-primary-soft)] text-[var(--cb-primary-ink)]">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold text-[var(--cb-text)]">
                  Kalkulator Estimasi Gaji CPNS (80%) &amp; PNS (100%)
                </h2>
                <span className="rounded-full bg-[var(--cb-warn-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--cb-warn)]">
                  Estimasi
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--cb-muted)]">
                Hitung perkiraan penghasilan bersih bulanan berdasarkan Tukin/TPP resmi per instansi (bukan
                sekadar rentang iklan), lengkap dengan potongan wajib dan proyeksi saat diangkat PNS 100%.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[var(--cb-muted)]">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-well)] px-2.5 py-1">
              <Lock className="h-3 w-3 text-[var(--cb-faint)]" />
              S-1 · Gol. III/a (MKG 0)
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-well)] px-2.5 py-1">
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
          <section className="cb-pane relative z-10 p-5">
            <div className="flex items-center gap-2 border-b border-[var(--cb-line)] pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--cb-pill)] font-mono text-xs font-bold text-[var(--cb-on-pill)]">
                1
              </span>
              <Users className="h-4 w-4 text-[var(--cb-primary)]" />
              <h3 className="text-sm font-extrabold text-[var(--cb-text)]">
                Keluarga &amp; Pendidikan
              </h3>
            </div>

            <div className="mt-4 space-y-4">
              {/* Status Menikah */}
              <div>
                <span className="mb-1.5 block text-xs font-bold text-[var(--cb-muted)]">
                  Status Pernikahan
                </span>
                <Segmented
                  items={[
                    { id: 'belum', label: 'Belum Menikah' },
                    { id: 'menikah', label: 'Menikah (+10%)' },
                  ]}
                  value={menikah ? 'menikah' : 'belum'}
                  onChange={(v) => setMenikah(v === 'menikah')}
                  label="Status pernikahan"
                  fullWidth
                />
              </div>

              {/* Jumlah Anak */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--cb-muted)]">
                    Jumlah Anak Tanggungan
                  </span>
                  <span className="text-[11px] text-[var(--cb-faint)]">
                    Maks. 2 anak (+2%/anak)
                  </span>
                </div>
                <Segmented
                  items={[
                    { id: '0', label: '0 Anak' },
                    { id: '1', label: '1 Anak' },
                    { id: '2', label: '2 Anak' },
                  ]}
                  value={String(jumlahAnak)}
                  onChange={(v) => setJumlahAnak(Number(v))}
                  label="Jumlah anak tanggungan"
                  fullWidth
                />
              </div>

              {/* Pendidikan (terkunci S-1) */}
              <div>
                <span className="mb-1.5 block text-xs font-bold text-[var(--cb-muted)]">
                  Pendidikan
                </span>
                <div className="cb-subcard flex items-center justify-between px-3 py-2.5 text-xs font-bold text-[var(--cb-text)]">
                  <span className="inline-flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-[var(--cb-faint)]" />
                    S-1 / D-IV (Golongan III/a)
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-well)] px-2 py-0.5 text-[10px] font-bold text-[var(--cb-muted)]">
                    <Lock className="h-3 w-3" />
                    Terkunci
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Langkah 2: Formasi (higher z-index so dropdown floats cleanly above Step 3) */}
          <section className="cb-pane relative z-20 p-5">
            <div className="flex items-center gap-2 border-b border-[var(--cb-line)] pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--cb-pill)] font-mono text-xs font-bold text-[var(--cb-on-pill)]">
                2
              </span>
              <Building2 className="h-4 w-4 text-[var(--cb-primary)]" />
              <h3 className="text-sm font-extrabold text-[var(--cb-text)]">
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

              {/* Program Studi */}
              <div>
                <label
                  htmlFor="gaji-prodi"
                  className="mb-1.5 flex items-center justify-between text-xs font-bold text-[var(--cb-muted)]"
                >
                  <span>Program Studi</span>
                  <span className="text-[11px] font-normal text-[var(--cb-faint)]">Opsional (info saja)</span>
                </label>
                <input
                  id="gaji-prodi"
                  type="text"
                  list="gaji-prodi-list"
                  value={programStudi}
                  onChange={(e) => setProgramStudi(e.target.value)}
                  placeholder="Mis. S-1 Teknik Informatika / Ilmu Komputer"
                  className="cb-input !text-xs"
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
              <div className="cb-subcard grid grid-cols-2 gap-2 p-3 text-[11px]">
                <div>
                  <span className="block text-[var(--cb-faint)]">Golongan Awal</span>
                  <span className="font-mono font-bold text-[var(--cb-text)]">
                    III/a · MKG 0 thn
                  </span>
                </div>
                <div>
                  <span className="block text-[var(--cb-faint)]">Wilayah / Zona</span>
                  <span className="font-bold text-[var(--cb-text)]">
                    Default (tanpa tunj.)
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Langkah 3: Parameter */}
          <section className="cb-pane relative z-10 p-5">
            <div className="flex items-center gap-2 border-b border-[var(--cb-line)] pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--cb-pill)] font-mono text-xs font-bold text-[var(--cb-on-pill)]">
                3
              </span>
              <SlidersHorizontal className="h-4 w-4 text-[var(--cb-primary)]" />
              <h3 className="text-sm font-extrabold text-[var(--cb-text)]">
                Parameter Perhitungan
              </h3>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="gaji-hari-makan"
                  className="mb-1.5 block text-xs font-bold text-[var(--cb-muted)]"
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
                  className="cb-input font-mono !text-xs font-bold"
                />
                <p className="mt-1 text-[10px] text-[var(--cb-faint)]">
                  Tarif {fmtRupiah(UANG_MAKAN_GOL_III_PER_HARI.nilai)}/hari
                </p>
              </div>

              <div>
                <label
                  htmlFor="gaji-tahun"
                  className="mb-1.5 block text-xs font-bold text-[var(--cb-muted)]"
                >
                  Tahun Perhitungan
                </label>
                <select
                  id="gaji-tahun"
                  value={tahun}
                  onChange={(e) => setTahun(parseInt(e.target.value, 10))}
                  className="cb-input font-mono !text-xs font-bold"
                >
                  <option value={2026}>2026</option>
                  <option value={2025}>2025</option>
                  <option value={2027}>2027</option>
                </select>
                <p className="mt-1 text-[10px] text-[var(--cb-faint)]">
                  Acuan PP 5/2024 &amp; PMK 32/2025
                </p>
              </div>
            </div>

            <div className="mt-3">
              <label
                htmlFor="gaji-tunj-lain"
                className="mb-1.5 flex items-center justify-between text-xs font-bold text-[var(--cb-muted)]"
              >
                <span>Tunjangan Lain (Rp/bulan)</span>
                <span className="text-[11px] font-normal text-[var(--cb-faint)]">Opsional</span>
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
                className="cb-input font-mono !text-xs font-bold"
              />
            </div>
          </section>
        </div>

        {/* RIGHT: Output Panel */}
        <div className="space-y-5 lg:col-span-7">
          {result.mode === 'fallback' ? (
            <section className="cb-notice-amber p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cb-warn)]" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold text-[var(--cb-text)]">
                      Data Tukin Instansi Belum Tersedia / Belum Terverifikasi
                    </h3>
                    <span className="rounded-full bg-[var(--cb-warn-soft)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--cb-warn)]">
                      Mode Rentang Perkiraan
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--cb-muted)]">
                    Hasil di bawah ini berupa <strong className="text-[var(--cb-text)]">rentang perkiraan</strong> dari pengumuman formasi
                    SSCASN ({selectedInstansi} — {activeJabatan}). {result.alasan}
                  </p>

                  <div className="mt-4 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-float)] p-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--cb-faint)]">
                      Rentang Penghasilan Pengumuman SSCASN
                    </span>
                    <div className="mt-1 font-mono text-2xl font-extrabold tracking-tight tabular-nums text-[var(--cb-text)] sm:text-3xl">
                      {result.gajiMin && result.gajiMax
                        ? `${fmtRupiah(result.gajiMin)} – ${fmtRupiah(result.gajiMax)}`
                        : result.gajiMin
                          ? fmtRupiah(result.gajiMin)
                          : 'Data rentang belum tersedia'}
                    </div>
                    <p className="mt-2 text-xs text-[var(--cb-muted)]">
                      Rincian komponen (gaji pokok, tunjangan keluarga/pangan, uang makan, Tukin, serta
                      potongan IWP &amp; BPJS) <strong className="text-[var(--cb-text)]">tidak tersedia</strong> pada mode fallback ini.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <>
              {/* Hero Callout Card: Perkiraan Gaji Bersih CPNS */}
              <section className="cb-callout p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/14 px-2.5 py-1 text-[11px] font-bold text-[#F3F7F8]">
                    Perkiraan Gaji Bersih CPNS (80%) · {tahun}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/14 px-2.5 py-1 text-[11px] font-bold text-[#E6F1F6]">
                    Kelas Jabatan {result.kelasJabatan} · Estimasi (Keyakinan{' '}
                    {result.tukinRef.keyakinan === 'tinggi' ? 'Tinggi' : 'Sedang'})
                  </span>
                </div>

                <div className="mt-3 font-mono text-3xl font-extrabold tracking-tight tabular-nums text-white sm:text-4xl">
                  {fmtRupiah(result.cpns.gajiBersih)}
                  <span className="ml-1.5 font-sans text-xs font-semibold text-[#CBE0EB]">/ bulan</span>
                </div>

                <p className="mt-2 text-xs text-[#D8E7EF]">
                  {selectedInstansi} · <strong className="text-white">{activeJabatan}</strong>
                  {programStudi.trim() ? ` · ${programStudi.trim()}` : ''}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/15 pt-3 text-xs">
                  <div>
                    <span className="block text-[10px] text-[#C5DBE7]">Penghasilan Kotor</span>
                    <span className="font-mono font-bold tabular-nums text-white">
                      {fmtRupiah(result.cpns.penghasilanKotor)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#C5DBE7]">Total Potongan</span>
                    <span className="font-mono font-bold tabular-nums text-[#F7C2B5]">
                      -{fmtRupiah(result.cpns.totalPotongan)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#C5DBE7]">Tukin CPNS (80%)</span>
                    <span className="font-mono font-bold tabular-nums text-[#AEE8D1]">
                      {fmtRupiah(result.cpns.tukin)}
                    </span>
                  </div>
                </div>
              </section>

              {(result.tukinRef.keyakinan !== 'tinggi' ||
                result.jabatanRule.kategoriJabatan === 'Pelaksana S-1') && (
                <div className="cb-notice-amber flex items-start gap-2.5 px-4 py-3 text-xs">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cb-warn)]" />
                  <div className="space-y-1 text-[var(--cb-muted)]">
                    {result.tukinRef.keyakinan !== 'tinggi' && (
                      <p>
                        <strong className="text-[var(--cb-text)]">Catatan Tukin ({result.tukinRef.dasarHukum}):</strong>{' '}
                        {result.tukinRef.catatan ||
                          'Data Tukin berkeyakinan sedang dan bersifat estimasi.'}
                      </p>
                    )}
                    {result.jabatanRule.kategoriJabatan === 'Pelaksana S-1' && (
                      <p>
                        <strong className="text-[var(--cb-text)]">Catatan Kelas Jabatan:</strong> {activeJabatan} dipetakan sebagai{' '}
                        <strong className="text-[var(--cb-text)]">Kelas Jabatan {result.kelasJabatan}</strong> (jabatan pelaksana S-1
                        sesuai KepmenPANRB 11/2024). Penetapan aktual mengikuti Permen kelas jabatan
                        masing-masing instansi.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Bar Komposisi */}
              <section className="cb-pane p-5">
                <h3 className="text-sm font-extrabold text-[var(--cb-text)]">
                  Komposisi Penghasilan Kotor CPNS
                </h3>
                <div
                  className="mt-3 flex h-3.5 w-full overflow-hidden rounded-full bg-[var(--cb-well)]"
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
                    <div key={item.id} className="cb-subcard px-3 py-2.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--cb-muted)]">
                        <span className={`h-2 w-2 shrink-0 rounded-full ${item.dot}`} />
                        <span className="truncate">{item.label}</span>
                      </div>
                      <div className="mt-1 font-mono text-xs font-extrabold tabular-nums text-[var(--cb-text)]">
                        {fmtRupiah(item.value)}
                      </div>
                      <div className="font-mono text-[10px] tabular-nums text-[var(--cb-faint)]">
                        {item.pct.toFixed(1)}%
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Tabel Rincian Penghasilan & Potongan */}
              <section className="cb-pane p-5">
                <h3 className="text-sm font-extrabold text-[var(--cb-text)]">
                  Rincian Penghasilan &amp; Potongan per Bulan
                </h3>
                <div className="mt-3 overflow-x-auto rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-glass-2)]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[var(--cb-well)] text-[var(--cb-muted)]">
                      <tr>
                        <th className="px-3.5 py-2.5 font-semibold">Komponen</th>
                        <th className="px-3.5 py-2.5 text-right font-semibold">CPNS (80%)</th>
                        <th className="px-3.5 py-2.5 text-right font-semibold">PNS (100%)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--cb-line)]">
                      <tr className="bg-[var(--cb-well)]/60">
                        <td
                          colSpan={3}
                          className="px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-wider text-[var(--cb-faint)]"
                        >
                          Penghasilan Kotor
                        </td>
                      </tr>
                      <tr className="cb-row">
                        <td className="px-3.5 py-2.5 font-medium text-[var(--cb-text)]">
                          Gaji Pokok (Gol. III/a MKG 0)
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--cb-text)]">
                          {fmtRupiah(result.cpns.gajiPokok)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-muted)]">
                          {fmtRupiah(result.pns.gajiPokok)}
                        </td>
                      </tr>
                      <tr className="cb-row">
                        <td className="px-3.5 py-2.5 font-medium text-[var(--cb-text)]">
                          Tunjangan Pasangan ({menikah ? '10%' : '0%'})
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--cb-text)]">
                          {fmtRupiah(result.cpns.tunjanganPasangan)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-muted)]">
                          {fmtRupiah(result.pns.tunjanganPasangan)}
                        </td>
                      </tr>
                      <tr className="cb-row">
                        <td className="px-3.5 py-2.5 font-medium text-[var(--cb-text)]">
                          Tunjangan Anak ({jumlahAnak} anak × 2%)
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--cb-text)]">
                          {fmtRupiah(result.cpns.tunjanganAnak)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-muted)]">
                          {fmtRupiah(result.pns.tunjanganAnak)}
                        </td>
                      </tr>
                      <tr className="cb-row">
                        <td className="px-3.5 py-2.5 font-medium text-[var(--cb-text)]">
                          Tunjangan Pangan / Beras ({result.jumlahJiwaPangan} jiwa)
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--cb-text)]">
                          {fmtRupiah(result.cpns.tunjanganPangan)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-muted)]">
                          {fmtRupiah(result.pns.tunjanganPangan)}
                        </td>
                      </tr>
                      <tr className="cb-row">
                        <td className="px-3.5 py-2.5 font-medium text-[var(--cb-text)]">
                          Uang Makan ({hariMakan} hari × {fmtRupiah(UANG_MAKAN_GOL_III_PER_HARI.nilai)})
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--cb-text)]">
                          {fmtRupiah(result.cpns.uangMakan)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-muted)]">
                          {fmtRupiah(result.pns.uangMakan)}
                        </td>
                      </tr>
                      <tr className="cb-row">
                        <td className="px-3.5 py-2.5 font-medium text-[var(--cb-text)]">
                          Tunjangan Kinerja / Tukin (Kelas {result.kelasJabatan})
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--cb-up)]">
                          {fmtRupiah(result.cpns.tukin)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-muted)]">
                          {fmtRupiah(result.pns.tukin)}
                        </td>
                      </tr>
                      {result.cpns.tunjanganLain > 0 && (
                        <tr className="cb-row">
                          <td className="px-3.5 py-2.5 font-medium text-[var(--cb-text)]">
                            Tunjangan Lain
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--cb-text)]">
                            {fmtRupiah(result.cpns.tunjanganLain)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-muted)]">
                            {fmtRupiah(result.pns.tunjanganLain)}
                          </td>
                        </tr>
                      )}
                      <tr className="bg-[var(--cb-well)] font-bold">
                        <td className="px-3.5 py-2.5 text-[var(--cb-text)]">
                          Total Penghasilan Kotor
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-text)]">
                          {fmtRupiah(result.cpns.penghasilanKotor)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-muted)]">
                          {fmtRupiah(result.pns.penghasilanKotor)}
                        </td>
                      </tr>

                      {/* Potongan */}
                      <tr className="bg-[var(--cb-well)]/60">
                        <td
                          colSpan={3}
                          className="px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-wider text-[var(--cb-faint)]"
                        >
                          Potongan Wajib (Belum Termasuk PPh 21)
                        </td>
                      </tr>
                      <tr className="cb-row">
                        <td className="px-3.5 py-2.5 font-medium text-[var(--cb-text)]">
                          Iuran Pensiun (4,75% × Gapok &amp; Tunj. Keluarga)
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-down)]">
                          -{fmtRupiah(result.cpns.potonganPensiun)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-down)] opacity-80">
                          -{fmtRupiah(result.pns.potonganPensiun)}
                        </td>
                      </tr>
                      <tr className="cb-row">
                        <td className="px-3.5 py-2.5 font-medium text-[var(--cb-text)]">
                          Tabungan Hari Tua / THT (3,25% × Gapok &amp; Tunj. Keluarga)
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-down)]">
                          -{fmtRupiah(result.cpns.potonganTht)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-down)] opacity-80">
                          -{fmtRupiah(result.pns.potonganTht)}
                        </td>
                      </tr>
                      <tr className="cb-row">
                        <td className="px-3.5 py-2.5 font-medium text-[var(--cb-text)]">
                          BPJS Kesehatan (1%, plafon dasar Rp12 jt)
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-down)]">
                          -{fmtRupiah(result.cpns.potonganBpjs)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-down)] opacity-80">
                          -{fmtRupiah(result.pns.potonganBpjs)}
                        </td>
                      </tr>
                      <tr className="bg-[var(--cb-down-soft)] font-bold">
                        <td className="px-3.5 py-2.5 text-[var(--cb-down)]">
                          Total Potongan
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-down)]">
                          -{fmtRupiah(result.cpns.totalPotongan)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--cb-down)] opacity-85">
                          -{fmtRupiah(result.pns.totalPotongan)}
                        </td>
                      </tr>

                      {/* Gaji Bersih */}
                      <tr className="bg-[var(--cb-primary-soft)] font-extrabold">
                        <td className="px-3.5 py-3 text-[var(--cb-text)]">
                          Perkiraan Gaji Bersih (Take-Home Pay)
                        </td>
                        <td className="px-3.5 py-3 text-right font-mono text-sm tabular-nums text-[var(--cb-primary-ink)]">
                          {fmtRupiah(result.cpns.gajiBersih)}
                        </td>
                        <td className="px-3.5 py-3 text-right font-mono text-sm tabular-nums text-[var(--cb-up)]">
                          {fmtRupiah(result.pns.gajiBersih)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Proyeksi saat jadi PNS 100% */}
              <section className="cb-tile cb-tile-sage p-5">
                <div className="flex items-center gap-2">
                  <ArrowUpRight className="h-4 w-4 text-[var(--cb-up)]" />
                  <h3 className="text-sm font-extrabold text-[var(--cb-text)]">
                    Proyeksi Saat Diangkat PNS (100%)
                  </h3>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-[var(--cb-glass-3)] p-3.5 shadow-[inset_0_0_0_1px_var(--cb-line)] dark:bg-[var(--cb-float)]">
                    <span className="block text-[11px] font-semibold text-[var(--cb-muted)]">
                      Gaji Bersih PNS / Bulan
                    </span>
                    <span className="mt-1 block font-mono text-base font-extrabold tabular-nums text-[var(--cb-up)]">
                      {fmtRupiah(result.pns.gajiBersih)}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-[var(--cb-glass-3)] p-3.5 shadow-[inset_0_0_0_1px_var(--cb-line)] dark:bg-[var(--cb-float)]">
                    <span className="block text-[11px] font-semibold text-[var(--cb-muted)]">
                      Selisih Kenaikan / Bulan
                    </span>
                    <span className="mt-1 block font-mono text-base font-extrabold tabular-nums text-[var(--cb-text)]">
                      +{fmtRupiah(result.selisihBulanan)}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-[var(--cb-glass-3)] p-3.5 shadow-[inset_0_0_0_1px_var(--cb-line)] dark:bg-[var(--cb-float)]">
                    <span className="block text-[11px] font-semibold text-[var(--cb-muted)]">
                      Selisih Kenaikan / Tahun (12 bln)
                    </span>
                    <span className="mt-1 block font-mono text-base font-extrabold tabular-nums text-[var(--cb-text)]">
                      +{fmtRupiah(result.selisihTahunan)}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-[11px] text-[var(--cb-muted)]">
                  Catatan: proyeksi tahunan (× 12 bulan){' '}
                  <strong className="text-[var(--cb-text)]">tidak termasuk THR, gaji ke-13, dan pajak PPh 21</strong>.
                </p>
              </section>
            </>
          )}

          {/* Dasar Data & Disclaimer */}
          <section className="cb-pane p-5">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[var(--cb-faint)]" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--cb-muted)]">
                Dasar Data &amp; Disclaimer
              </h3>
            </div>
            <p className="cb-subcard mt-2.5 px-3.5 py-2.5 text-xs font-semibold text-[var(--cb-text)]">
              Hasil kalkulator ini adalah <strong>estimasi simulasi, bukan slip gaji resmi</strong>. Nilai
              aktual di instansi dapat berbeda karena potongan PPh 21, capaian kinerja, kehadiran, atau
              peraturan internal terbaru.
            </p>
            <ul className="mt-3 space-y-1.5 text-[11px] leading-relaxed text-[var(--cb-muted)]">
              <li>
                <strong className="text-[var(--cb-text)]">Gaji Pokok:</strong> {GAJI_POKOK_III_A_MKG_0.sumber} (ditetapkan{' '}
                {GAJI_POKOK_III_A_MKG_0.tanggal}).
              </li>
              <li>
                <strong className="text-[var(--cb-text)]">Tunjangan Keluarga:</strong> {TUNJANGAN_KELUARGA_REF.pasanganPersen.sumber} &amp;{' '}
                {TUNJANGAN_KELUARGA_REF.anakPersenPerAnak.sumber}.
              </li>
              <li>
                <strong className="text-[var(--cb-text)]">Tunjangan Pangan:</strong> {TUNJANGAN_PANGAN_PER_JIWA.sumber} (ditetapkan{' '}
                {TUNJANGAN_PANGAN_PER_JIWA.tanggal}).
              </li>
              <li>
                <strong className="text-[var(--cb-text)]">Uang Makan:</strong> {UANG_MAKAN_GOL_III_PER_HARI.sumber} (ditetapkan{' '}
                {UANG_MAKAN_GOL_III_PER_HARI.tanggal}).
              </li>
              <li>
                <strong className="text-[var(--cb-text)]">Potongan Wajib:</strong> {POTONGAN_REF.iuranPensiun.sumber};{' '}
                {POTONGAN_REF.tht.sumber}; {POTONGAN_REF.bpjsKesehatan.sumber}.
              </li>
              {result.tukinRef && (
                <li>
                  <strong className="text-[var(--cb-text)]">Tukin {result.tukinRef.instansi}:</strong> {result.tukinRef.dasarHukum}{' '}
                  (aturan {result.tukinRef.tanggalAturan}).
                </li>
              )}
              {result.jabatanRule && (
                <li>
                  <strong className="text-[var(--cb-text)]">Pemetaan Kelas Jabatan:</strong> {result.jabatanRule.sumber} (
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
