import { useState, type ReactNode } from 'react';
import {
  Building2,
  Calculator,
  CalendarClock,
  Columns2,
  Compass,
  Info,
  LayoutDashboard,
  ListFilter,
  Megaphone,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import type { BasisType, CpnsMeta, MenuId } from '../types';

const EXT_NOTICE_STORAGE_KEY = 'cpns2026_notice_ext_20261227_dismissed';

export interface NavItem {
  id: MenuId;
  label: string;
  shortLabel: string;
  desc: string;
  icon: typeof LayoutDashboard;
  badge?: number;
}

export function Shell({
  activeMenu,
  onSelectMenu,
  basis,
  onChangeBasis,
  theme,
  onToggleTheme,
  onOpenFormula,
  meta,
  favCount,
  cmpCount,
  filteredCount,
  children,
}: {
  activeMenu: MenuId;
  onSelectMenu: (id: MenuId) => void;
  basis: BasisType;
  onChangeBasis: (b: BasisType) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenFormula: () => void;
  meta: CpnsMeta;
  favCount: number;
  cmpCount: number;
  filteredCount: number;
  children: ReactNode;
}) {
  const navItems: NavItem[] = [
    {
      id: 'ringkasan',
      label: 'Ringkasan',
      shortLabel: 'Ringkas',
      desc: 'KPI, peluang terbaik & status hari ini',
      icon: LayoutDashboard,
    },
    {
      id: 'formasi',
      label: 'Jelajah Formasi',
      shortLabel: 'Formasi',
      desc: 'Cari, filter SKB, & override aktual',
      icon: ListFilter,
      badge: filteredCount,
    },
    {
      id: 'instansi',
      label: 'Instansi & Wilayah',
      shortLabel: 'Instansi',
      desc: 'Peta 19 instansi, provinsi & jurusan',
      icon: Building2,
    },
    {
      id: 'jadwal',
      label: 'Jadwal & Tahapan',
      shortLabel: 'Jadwal',
      desc: 'Linimasa BKN & aturan SKD/SKB',
      icon: CalendarClock,
    },
    {
      id: 'gaji',
      label: 'Kalkulator Gaji',
      shortLabel: 'Gaji',
      desc: 'Estimasi THP CPNS 80% & PNS 100%',
      icon: Calculator,
    },
    {
      id: 'bandingkan',
      label: 'Bandingkan & Favorit',
      shortLabel: 'Simpan',
      desc: 'Komparasi maks. 3 & daftar simpanan',
      icon: Columns2,
      badge: cmpCount > 0 ? cmpCount : favCount > 0 ? favCount : undefined,
    },
  ];

  const currentNav = navItems.find((n) => n.id === activeMenu) ?? navItems[0];
  const isDark = theme === 'dark';
  const [noticeDismissed, setNoticeDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(EXT_NOTICE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const handleDismissNotice = () => {
    setNoticeDismissed(true);
    try {
      localStorage.setItem(EXT_NOTICE_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-72 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-r lg:border-slate-200/80 lg:bg-white dark:lg:border-slate-800 dark:lg:bg-slate-900">
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold tracking-wide text-blue-700 ring-1 ring-blue-200/70 dark:bg-blue-950/70 dark:text-blue-300 dark:ring-blue-800/70">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
              SSCASN & BKN 2026
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
              title={isDark ? 'Mode terang' : 'Mode gelap'}
              className="rounded-xl border border-slate-200 bg-slate-50 p-1.5 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                CPNS <span className="text-blue-600 dark:text-blue-400">Informatika</span>
              </h1>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Peta Peluang 2026</p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Menu utama">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeMenu;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectMenu(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`group flex w-full items-start gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all duration-150 ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon
                  className={`mt-0.5 h-4 w-4 shrink-0 transition-colors ${
                    active
                      ? 'text-white'
                      : 'text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-200'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold">{item.label}</span>
                    {item.badge !== undefined && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p
                    className={`truncate text-[11px] ${
                      active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Basis Rasio Switcher */}
        <div className="border-t border-slate-100 p-4 dark:border-slate-800">
          <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70 dark:bg-slate-800/70 dark:ring-slate-700/70">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Basis Rasio BKN
              </span>
              <button
                type="button"
                onClick={onOpenFormula}
                aria-label="Info data aktual vs estimasi dan cara hitung"
                title="Aktual vs Estimasi & Cara Hitung"
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/60"
              >
                <Info className="h-3.5 w-3.5" />
                Info Data
              </button>
            </div>
            <div
              className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-900"
              role="group"
              aria-label="Pilih basis rasio"
            >
              <button
                type="button"
                aria-pressed={basis === 'pelamar'}
                onClick={() => onChangeBasis('pelamar')}
                className={`rounded-md px-2 py-1.5 text-xs font-semibold transition-all ${
                  basis === 'pelamar'
                    ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Pelamar
              </button>
              <button
                type="button"
                aria-pressed={basis === 'submit'}
                onClick={() => onChangeBasis('submit')}
                className={`rounded-md px-2 py-1.5 text-xs font-semibold transition-all ${
                  basis === 'submit'
                    ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Submit
              </button>
            </div>
            <p className="mt-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
              Snapshot BKN {meta.bkn?.labelTanggal || '11 Des 2026'} · SSCASN 9 Des 2026.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <div className="flex items-center gap-2 lg:hidden">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
                  <Compass className="h-4 w-4" />
                </span>
                <span className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                  CPNS <span className="text-blue-600 dark:text-blue-400">Informatika</span>
                </span>
              </div>
              <div className="hidden lg:block">
                <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {currentNav.label}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{currentNav.desc}</p>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div
                className="flex items-center rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800 lg:hidden"
                role="group"
                aria-label="Basis rasio"
              >
                <button
                  type="button"
                  aria-pressed={basis === 'pelamar'}
                  onClick={() => onChangeBasis('pelamar')}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-all ${
                    basis === 'pelamar'
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Pelamar
                </button>
                <button
                  type="button"
                  aria-pressed={basis === 'submit'}
                  onClick={() => onChangeBasis('submit')}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-all ${
                    basis === 'submit'
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Submit
                </button>
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
                aria-pressed={isDark}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {isDark ? (
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-slate-600" />
                )}
                <span className="hidden sm:inline">{isDark ? 'Terang' : 'Gelap'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenFormula}
                aria-label="Info data aktual vs estimasi dan cara hitung"
                title="Aktual vs Estimasi & Cara Hitung"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Info className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <span className="hidden sm:inline">Info Data</span>
              </button>

              {cmpCount > 0 && activeMenu !== 'bandingkan' && (
                <button
                  type="button"
                  onClick={() => onSelectMenu('bandingkan')}
                  className="hidden items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 sm:inline-flex"
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  Bandingkan ({cmpCount})
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-24 sm:px-6 lg:pb-10">
          {!noticeDismissed && (
            <div
              role="status"
              className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/90 px-4 py-3 text-amber-950 shadow-2xs dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-100"
            >
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                <Megaphone className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1 text-xs leading-relaxed sm:text-[13px]">
                <span className="mr-1.5 inline-flex items-center rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white dark:bg-amber-600">
                  Update BKN
                </span>
                <strong className="font-bold">Pendaftaran CPNS 2026 resmi diperpanjang</strong> dari{' '}
                <span className="line-through opacity-70">21 Desember</span> menjadi{' '}
                <strong className="font-extrabold">27 Desember 2026</strong>{' '}
                <span className="text-amber-900/80 dark:text-amber-200/80">
                  (Surat Kepala BKN No. 9002/B-KS.04.01/SD/K/2026).
                </span>
                {activeMenu !== 'jadwal' && (
                  <button
                    type="button"
                    onClick={() => onSelectMenu('jadwal')}
                    className="ml-2 inline-flex items-center font-bold text-amber-800 underline decoration-amber-400 underline-offset-2 transition-colors hover:text-amber-950 dark:text-amber-300 dark:hover:text-amber-100"
                  >
                    Lihat Jadwal
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={handleDismissNotice}
                aria-label="Tutup pengumuman perpanjangan pendaftaran"
                className="rounded-lg p-1 text-amber-700/80 transition-colors hover:bg-amber-200/60 hover:text-amber-950 dark:text-amber-300/80 dark:hover:bg-amber-900/60 dark:hover:text-amber-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {children}
        </main>

        {/* Footer */}
        <footer className="hidden border-t border-slate-200/70 bg-white/60 px-6 py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 lg:block">
          Data: SSCASN BKN (formasi) & statistik pelamar resmi BKN per instansi. Rasio per formasi bersifat estimasi
          indikatif; favorit & pelamar aktual tersimpan lokal di browser Anda.
        </footer>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md pb-safe dark:border-slate-800 dark:bg-slate-900/95 lg:hidden"
      >
        <div className="grid grid-cols-6 px-1 pt-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeMenu;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectMenu(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors ${
                  active
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                    active ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="truncate">{item.shortLabel}</span>
                {item.id === 'bandingkan' && cmpCount > 0 && (
                  <span className="absolute top-1 right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 font-mono text-[9px] font-bold text-white">
                    {cmpCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
