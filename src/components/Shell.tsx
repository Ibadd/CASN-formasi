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
  X,
} from 'lucide-react';
import type { BasisType, CpnsMeta, MenuId } from '../types';
import { Segmented } from './CorbelPrimitives';
import { ThemeRevealToggle } from './ThemeRevealToggle';

const EXT_NOTICE_STORAGE_KEY = 'cpns2026_notice_ext_20261227_dismissed';

const BASIS_ITEMS: { id: BasisType; label: string }[] = [
  { id: 'pelamar', label: 'Pelamar' },
  { id: 'submit', label: 'Submit' },
];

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
  onChangeTheme,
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
  onChangeTheme: (next: 'light' | 'dark') => void;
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
    <div className="relative min-h-dvh text-[var(--cb-text)] lg:flex">
      {/* Ambient Corbel Mesh Layer */}
      <div className="cb-mesh" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      {/* Desktop Frosted Glass Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-72 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-r lg:border-[var(--cb-line)] lg:bg-[var(--cb-glass)] lg:backdrop-blur-xl">
        <div className="px-5 pt-6 pb-4">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cb-primary-soft)] px-2.5 py-1 text-[11px] font-bold tracking-wide text-[var(--cb-primary-ink)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--cb-primary)]" />
            SSCASN &amp; BKN 2026
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--cb-ocean)] text-[#F3F7F8] shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-[var(--cb-text)]">
                CPNS <span className="text-[var(--cb-primary)]">Informatika</span>
              </h1>
              <p className="text-[11px] font-medium text-[var(--cb-muted)]">Peta Peluang 2026</p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 px-3 py-2" aria-label="Menu utama">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeMenu;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectMenu(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`group flex w-full items-start gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-all duration-150 ${
                  active
                    ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)] shadow-[0_10px_22px_-12px_rgba(22,36,45,0.45)]'
                    : 'text-[var(--cb-text)] hover:bg-[var(--cb-well)]'
                }`}
              >
                <Icon
                  className={`mt-0.5 h-4 w-4 shrink-0 transition-colors ${
                    active
                      ? 'text-[var(--cb-on-pill)]'
                      : 'text-[var(--cb-faint)] group-hover:text-[var(--cb-text)]'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold">{item.label}</span>
                    {item.badge !== undefined && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                          active
                            ? 'bg-white/20 text-[var(--cb-on-pill)] dark:bg-black/15'
                            : 'bg-[var(--cb-well)] text-[var(--cb-muted)]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p
                    className={`truncate text-[11px] ${
                      active ? 'opacity-78' : 'text-[var(--cb-muted)]'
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
        <div className="border-t border-[var(--cb-line)] p-4">
          <div className="cb-subcard p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--cb-muted)]">
                Basis Rasio BKN
              </span>
              <button
                type="button"
                onClick={onOpenFormula}
                aria-label="Info data aktual vs estimasi dan cara hitung"
                title="Aktual vs Estimasi & Cara Hitung"
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold text-[var(--cb-primary-ink)] transition-colors hover:bg-[var(--cb-primary-soft)]"
              >
                <Info className="h-3.5 w-3.5" />
                Info Data
              </button>
            </div>
            <div className="mt-2.5">
              <Segmented
                items={BASIS_ITEMS}
                value={basis}
                onChange={onChangeBasis}
                label="Pilih basis rasio BKN"
                fullWidth
              />
            </div>
            <p className="mt-2.5 text-[11px] leading-snug text-[var(--cb-faint)]">
              Snapshot BKN {meta.bkn?.labelTanggal || '11 Des 2026'} · SSCASN 9 Des 2026.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Glass Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[var(--cb-line)] bg-[var(--cb-glass-2)] backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <div className="flex items-center gap-2 lg:hidden">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--cb-ocean)] text-[#F3F7F8]">
                  <Compass className="h-4 w-4" />
                </span>
                <span className="truncate text-sm font-extrabold text-[var(--cb-text)]">
                  CPNS <span className="text-[var(--cb-primary)]">Informatika</span>
                </span>
              </div>
              <div className="hidden lg:block">
                <h2 className="text-lg font-extrabold tracking-tight text-[var(--cb-text)]">
                  {currentNav.label}
                </h2>
                <p className="text-xs text-[var(--cb-muted)]">{currentNav.desc}</p>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <div className="shrink-0 lg:hidden">
                <Segmented
                  items={BASIS_ITEMS}
                  value={basis}
                  onChange={onChangeBasis}
                  label="Basis rasio"
                  small
                />
              </div>

              <ThemeRevealToggle theme={theme} onThemeChange={onChangeTheme} />

              <button
                type="button"
                onClick={onOpenFormula}
                aria-label="Info data aktual vs estimasi dan cara hitung"
                title="Aktual vs Estimasi & Cara Hitung"
                className="cb-btn cb-btn-sm !w-9 !px-0 sm:!w-auto sm:!px-3"
              >
                <Info className="h-3.5 w-3.5 text-[var(--cb-primary)]" />
                <span className="hidden sm:inline">Info Data</span>
              </button>

              {cmpCount > 0 && activeMenu !== 'bandingkan' && (
                <button
                  type="button"
                  onClick={() => onSelectMenu('bandingkan')}
                  className="cb-btn-ink cb-btn-sm hidden sm:inline-flex"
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
            <div role="status" className="cb-notice-amber mb-5 flex items-start gap-3 px-4 py-3">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]">
                <Megaphone className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1 text-xs leading-relaxed sm:text-[13px]">
                <span className="mr-1.5 inline-flex items-center rounded-full bg-[var(--cb-warn)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#FBFDFC] dark:text-[#0F171C]">
                  Update BKN
                </span>
                <strong className="font-bold">Pendaftaran CPNS 2026 resmi diperpanjang</strong> dari{' '}
                <span className="line-through opacity-65">21 Desember</span> menjadi{' '}
                <strong className="font-extrabold">27 Desember 2026</strong>{' '}
                <span className="text-[var(--cb-muted)]">
                  (Surat Kepala BKN No. 9002/B-KS.04.01/SD/K/2026).
                </span>
                {activeMenu !== 'jadwal' && (
                  <button
                    type="button"
                    onClick={() => onSelectMenu('jadwal')}
                    className="ml-2 inline-flex items-center font-bold text-[var(--cb-warn)] underline decoration-current/45 underline-offset-2 transition-opacity hover:opacity-80"
                  >
                    Lihat Jadwal
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={handleDismissNotice}
                aria-label="Tutup pengumuman perpanjangan pendaftaran"
                className="rounded-full p-1 text-[var(--cb-muted)] transition-colors hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {children}
        </main>

        {/* Footer */}
        <footer className="hidden border-t border-[var(--cb-line)] bg-[var(--cb-glass)] px-6 py-4 text-center text-xs text-[var(--cb-faint)] backdrop-blur-md lg:block">
          Data: SSCASN BKN (formasi) &amp; statistik pelamar resmi BKN per instansi. Rasio per formasi bersifat
          estimasi indikatif; favorit &amp; pelamar aktual tersimpan lokal di browser Anda.
        </footer>
      </div>

      {/* Mobile Bottom Glass Navigation */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--cb-line)] bg-[var(--cb-glass-3)]/92 backdrop-blur-xl pb-safe dark:bg-[var(--cb-float)]/94 lg:hidden"
      >
        <div className="grid grid-cols-6 px-1.5 pt-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeMenu;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectMenu(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold transition-colors ${
                  active
                    ? 'text-[var(--cb-text)]'
                    : 'text-[var(--cb-muted)] hover:text-[var(--cb-text)]'
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                    active ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="truncate">{item.shortLabel}</span>
                {item.id === 'bandingkan' && cmpCount > 0 && (
                  <span className="absolute top-0.5 right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--cb-primary)] px-1 font-mono text-[9px] font-bold text-[#F4F8F7] dark:text-[#0F171C]">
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
