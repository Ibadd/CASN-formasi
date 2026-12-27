import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, domAnimation, LazyMotion, m, MotionConfig } from 'motion/react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { DetailModal } from './components/DetailModal';
import { FormulaModal } from './components/FormulaModal';
import { Shell } from './components/Shell';
import { Toast } from './components/Toast';
import {
  annotateRows,
  buildModelStats,
  DEFAULT_FILTERS,
  filterRows,
  loadValidatedActual,
  loadValidatedCmp,
  loadValidatedFav,
  lsGet,
  lsSet,
  mergeBknStats,
  parseImportPayload,
} from './lib/model';
import { ComparePage } from './pages/ComparePage';
import { FormasiPage } from './pages/FormasiPage';
import { GajiPage } from './pages/GajiPage';
import { InstansiPage } from './pages/InstansiPage';
import { JadwalPage } from './pages/JadwalPage';
import { OverviewPage } from './pages/OverviewPage';
import type {
  BasisType,
  BknStatsFile,
  CpnsDataset,
  FilterState,
  InstansiStat,
  MenuId,
  SkbType,
  ToastItem,
} from './types';

const VALID_MENUS: MenuId[] = ['ringkasan', 'formasi', 'instansi', 'jadwal', 'gaji', 'bandingkan'];
const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

function readMenuFromHash(): MenuId {
  const hash = window.location.hash.replace(/^#/, '') as MenuId;
  return VALID_MENUS.includes(hash) ? hash : 'ringkasan';
}

function readInitialTheme(): 'light' | 'dark' {
  const saved = lsGet<string | null>('cpns_theme', null);
  if (saved === 'dark' || saved === 'light') return saved;
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export default function App() {
  const [dataset, setDataset] = useState<CpnsDataset | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [menu, setMenu] = useState<MenuId>(readMenuFromHash);
  const [theme, setTheme] = useState<'light' | 'dark'>(readInitialTheme);
  const [basis, setBasis] = useState<BasisType>(() =>
    lsGet<string>('cpns_basis', 'pelamar') === 'submit' ? 'submit' : 'pelamar',
  );
  const [actual, setActual] = useState<Record<string, number>>({});
  const [fav, setFav] = useState<Record<string, 1>>({});
  const [cmp, setCmp] = useState<string[]>([]);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const [detailId, setDetailId] = useState<string | null>(null);
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [toast, setToast] = useState<ToastItem | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef(0);

  const showToast = useCallback(
    (msg: string, kind: ToastItem['kind'] = 'ok', actionLabel?: string, actionFn?: () => void) => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      const id = ++toastSeqRef.current;
      setToast({ id, msg, kind, actionLabel, actionFn });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, actionLabel ? 7500 : 4200);
    },
    [],
  );

  const hideToast = useCallback(() => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  // Load dataset + BKN stats in parallel (safe fallback to data.json if bkn-stats.json fails)
  useEffect(() => {
    let cancelled = false;
    const dataPromise = fetch('./data.json').then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<CpnsDataset>;
    });
    const bknPromise = fetch('./bkn-stats.json')
      .then((res) => (res.ok ? (res.json() as Promise<BknStatsFile>) : null))
      .catch(() => null);

    Promise.all([dataPromise, bknPromise])
      .then(([rawData, bknStats]) => {
        if (cancelled) return;
        const merged = mergeBknStats(rawData, bknStats);
        const validIds = new Set(merged.rows.map((r) => r.id));
        setDataset(merged);
        setActual(loadValidatedActual(validIds));
        setFav(loadValidatedFav(validIds));
        setCmp(loadValidatedCmp(validIds));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Gagal memuat data formasi.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Apply theme class & meta theme-color
  const applyThemeToDom = useCallback((next: 'light' | 'dark') => {
    const root = document.documentElement;
    root.classList.toggle('dark', next === 'dark');
    root.style.colorScheme = next;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', next === 'dark' ? '#0D1317' : '#E8EEEB');
  }, []);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme, applyThemeToDom]);

  const handleChangeTheme = useCallback(
    (next: 'light' | 'dark') => {
      applyThemeToDom(next);
      setTheme(next);
      lsSet('cpns_theme', next);
    },
    [applyThemeToDom],
  );

  // Hash navigation sync
  useEffect(() => {
    const onHash = () => setMenu(readMenuFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((next: MenuId) => {
    setMenu(next);
    if (window.location.hash !== `#${next}`) {
      window.history.replaceState(null, '', `#${next}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const modelStats = useMemo(() => (dataset ? buildModelStats(dataset.rows) : null), [dataset]);

  const annotatedRows = useMemo(() => {
    if (!dataset || !modelStats) return [];
    return annotateRows(dataset.rows, modelStats, basis, actual);
  }, [dataset, modelStats, basis, actual]);

  const byId = useMemo(() => {
    const map: Record<string, (typeof annotatedRows)[number]> = {};
    for (const r of annotatedRows) map[r.id] = r;
    return map;
  }, [annotatedRows]);

  const instByName = useMemo(() => {
    const map: Record<string, InstansiStat> = {};
    if (dataset) {
      for (const s of dataset.instansiStats) map[s.instansi] = s;
    }
    return map;
  }, [dataset]);

  const filteredRows = useMemo(
    () => filterRows(annotatedRows, filters, fav),
    [annotatedRows, filters, fav],
  );

  // Pure state mutations + separate persistence
  const handleChangeBasis = useCallback((next: BasisType) => {
    setBasis(next);
    lsSet('cpns_basis', next);
  }, []);

  const handleSetActual = useCallback(
    (id: string, rawVal: string) => {
      const parsed = parseFloat(rawVal);
      const next = { ...actual };
      if (Number.isFinite(parsed) && parsed > 0) next[id] = parsed;
      else delete next[id];
      setActual(next);
      lsSet('cpns_actual', next);
    },
    [actual],
  );

  const handleToggleFav = useCallback(
    (id: string) => {
      const next = { ...fav };
      if (next[id]) {
        delete next[id];
      } else {
        next[id] = 1;
      }
      setFav(next);
      lsSet('cpns_fav', next);
    },
    [fav],
  );

  const handleToggleCmp = useCallback(
    (id: string) => {
      const idx = cmp.indexOf(id);
      if (idx > -1) {
        const next = cmp.filter((x) => x !== id);
        setCmp(next);
        lsSet('cpns_cmp', next);
        showToast('Formasi dihapus dari perbandingan.', 'ok');
      } else if (cmp.length < 3) {
        const next = [...cmp, id];
        setCmp(next);
        lsSet('cpns_cmp', next);
        showToast(`Ditambahkan ke perbandingan (${next.length}/3).`, 'ok');
      } else {
        showToast('Maksimal 3 formasi untuk dibandingkan.', 'warn');
      }
    },
    [cmp, showToast],
  );

  const handleClearCmp = useCallback(() => {
    setCmp([]);
    lsSet('cpns_cmp', []);
    showToast('Daftar perbandingan dikosongkan.', 'ok');
  }, [showToast]);

  const handleUpdateFilters = useCallback((patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    showToast('Semua filter dikembalikan ke awal.', 'ok');
  }, [showToast]);

  const handleExportBackup = useCallback(() => {
    const payload = {
      versi: 1,
      diekspor: new Date().toISOString(),
      pelamar: actual,
      favorit: Object.keys(fav),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cpns-backup.json';
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 500);
    showToast('Backup JSON berhasil diunduh.', 'ok');
  }, [actual, fav, showToast]);

  const handleImportFile = useCallback(
    (file: File) => {
      if (!dataset) return;
      if (file.size > MAX_IMPORT_BYTES) {
        showToast('File terlalu besar (maksimal 2 MB).', 'err');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const validIds = new Set(dataset.rows.map((r) => r.id));
          const res = parseImportPayload(file.name, String(reader.result || ''), validIds);
          const prevActual = { ...actual };
          const prevFav = { ...fav };

          const nextActual = { ...actual, ...res.actual };
          const nextFav = { ...fav };
          for (const id of res.favIds) nextFav[id] = 1;

          setActual(nextActual);
          setFav(nextFav);
          lsSet('cpns_actual', nextActual);
          lsSet('cpns_fav', nextFav);

          showToast(
            `Import selesai: ${res.applied} baris diterapkan${res.skipped ? `, ${res.skipped} dilewati` : ''}.`,
            'ok',
            'Urungkan',
            () => {
              setActual(prevActual);
              setFav(prevFav);
              lsSet('cpns_actual', prevActual);
              lsSet('cpns_fav', prevFav);
              showToast('Perubahan import dibatalkan.', 'ok');
            },
          );
        } catch (err: unknown) {
          showToast(`File tidak valid: ${err instanceof Error ? err.message : 'format salah'}`, 'err');
        }
      };
      reader.onerror = () => showToast('Gagal membaca file.', 'err');
      reader.readAsText(file, 'UTF-8');
    },
    [dataset, actual, fav, showToast],
  );

  // Cross-menu jump helpers
  const jumpToInst = useCallback(
    (inst: string) => {
      setFilters((prev) => ({
        ...prev,
        inst: prev.inst === inst ? '' : inst,
        page: 1,
      }));
      navigate('formasi');
    },
    [navigate],
  );

  const jumpToProv = useCallback(
    (prov: string) => {
      setFilters((prev) => ({
        ...prev,
        prov: prev.prov === prov ? '' : prov,
        page: 1,
      }));
      navigate('formasi');
    },
    [navigate],
  );

  const jumpToKat = useCallback(
    (kat: string) => {
      setFilters((prev) => ({
        ...prev,
        kat: prev.kat === kat ? '' : kat,
        page: 1,
      }));
      navigate('formasi');
    },
    [navigate],
  );

  const jumpToSkb = useCallback(
    (skb: SkbType) => {
      setFilters((prev) => ({ ...prev, skb, page: 1 }));
      navigate('formasi');
    },
    [navigate],
  );

  const cmpRows = useMemo(() => cmp.map((id) => byId[id]).filter(Boolean), [cmp, byId]);
  const favRows = useMemo(
    () => annotatedRows.filter((r) => fav[r.id]),
    [annotatedRows, fav],
  );

  if (loadError) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--cb-bg)] p-6 text-[var(--cb-text)]">
        <div className="cb-pane max-w-md p-6 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-[var(--cb-down)]" />
          <h1 className="mt-3 text-base font-extrabold text-[var(--cb-text)]">Gagal Memuat Data Formasi</h1>
          <p className="mt-1 text-xs text-[var(--cb-muted)]">{loadError}</p>
        </div>
      </div>
    );
  }

  if (!dataset) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-[var(--cb-bg)] p-6 text-[var(--cb-muted)]">
        <Loader2 className="h-7 w-7 animate-spin text-[var(--cb-primary)]" />
        <p className="text-sm font-semibold">Memuat 1.095 formasi CPNS Informatika 2026…</p>
      </div>
    );
  }

  const activeDetailRow = detailId ? byId[detailId] ?? null : null;

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <Shell
          activeMenu={menu}
          onSelectMenu={navigate}
          basis={basis}
          onChangeBasis={handleChangeBasis}
          theme={theme}
          onChangeTheme={handleChangeTheme}
          onOpenFormula={() => setFormulaOpen(true)}
          meta={dataset.meta}
          favCount={favRows.length}
          cmpCount={cmpRows.length}
          filteredCount={filteredRows.length}
        >
          <AnimatePresence mode="wait">
            <m.div
              key={menu}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              {menu === 'ringkasan' && (
                <OverviewPage
                  rows={annotatedRows}
                  instansiStats={dataset.instansiStats}
                  meta={dataset.meta}
                  basis={basis}
                  onOpenDetail={setDetailId}
                  onNavigate={navigate}
                  onJumpToSkb={jumpToSkb}
                  onOpenFormula={() => setFormulaOpen(true)}
                />
              )}
              {menu === 'formasi' && (
                <FormasiPage
                  allRows={annotatedRows}
                  filteredRows={filteredRows}
                  filters={filters}
                  basis={basis}
                  fav={fav}
                  cmp={cmp}
                  onUpdateFilters={handleUpdateFilters}
                  onResetFilters={handleResetFilters}
                  onOpenDetail={setDetailId}
                  onToggleFav={handleToggleFav}
                  onToggleCmp={handleToggleCmp}
                  onSetActual={handleSetActual}
                  onExportBackup={handleExportBackup}
                  onImportFile={handleImportFile}
                  onOpenFormula={() => setFormulaOpen(true)}
                />
              )}
              {menu === 'instansi' && (
                <InstansiPage
                  rows={annotatedRows}
                  instansiStats={dataset.instansiStats}
                  meta={dataset.meta}
                  bknHistory={dataset.bknHistory ?? []}
                  basis={basis}
                  selectedInst={filters.inst}
                  selectedProv={filters.prov}
                  selectedKat={filters.kat}
                  onSelectInst={jumpToInst}
                  onSelectProv={jumpToProv}
                  onSelectKat={jumpToKat}
                />
              )}
              {menu === 'jadwal' && <JadwalPage />}
              {menu === 'gaji' && (
                <GajiPage rows={annotatedRows} instansiStats={dataset.instansiStats} />
              )}
              {menu === 'bandingkan' && (
                <ComparePage
                  cmpRows={cmpRows}
                  favRows={favRows}
                  cmpIds={cmp}
                  onOpenDetail={setDetailId}
                  onToggleCmp={handleToggleCmp}
                  onToggleFav={handleToggleFav}
                  onClearCmp={handleClearCmp}
                  onExportBackup={handleExportBackup}
                  onNavigate={navigate}
                />
              )}
            </m.div>
          </AnimatePresence>
        </Shell>

        <DetailModal
          row={activeDetailRow}
          instStat={activeDetailRow ? instByName[activeDetailRow.instansi] : undefined}
          latestBknDate={dataset.meta.bkn?.snapshot?.slice(0, 10)}
          basis={basis}
          isFav={activeDetailRow ? !!fav[activeDetailRow.id] : false}
          isCmp={activeDetailRow ? cmp.includes(activeDetailRow.id) : false}
          onClose={() => setDetailId(null)}
          onToggleFav={handleToggleFav}
          onToggleCmp={handleToggleCmp}
          onSetActual={handleSetActual}
          onToast={showToast}
        />

        <FormulaModal open={formulaOpen} onClose={() => setFormulaOpen(false)} meta={dataset.meta} />

        <Toast toast={toast} onClose={hideToast} />
      </LazyMotion>
    </MotionConfig>
  );
}
