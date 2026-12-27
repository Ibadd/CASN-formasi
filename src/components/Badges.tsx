import { clamp, probTxt, ratioTier, rtxt, SKB_LABEL } from '../lib/model';
import type { CalcResult, RatioTier, SkbType } from '../types';

const TIER_PILL: Record<RatioTier, string> = {
  g: 'bg-[var(--cb-up-soft)] text-[var(--cb-up)]',
  a: 'bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]',
  r: 'bg-[var(--cb-down-soft)] text-[var(--cb-down)]',
};

const TIER_BAR: Record<RatioTier, string> = {
  g: 'bg-[var(--cb-up)]',
  a: 'bg-[var(--cb-warn)]',
  r: 'bg-[var(--cb-down)]',
};

export const TIER_TEXT: Record<RatioTier, string> = {
  g: 'text-[var(--cb-up)]',
  a: 'text-[var(--cb-warn)]',
  r: 'text-[var(--cb-down)]',
};

export function RatioBadge({ ratio, className = '' }: { ratio: number; className?: string }) {
  const tier = ratioTier(ratio);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${TIER_PILL[tier]} ${className}`}
    >
      {rtxt(ratio)}
    </span>
  );
}

export function StatusBadge({ aktual }: { aktual: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
        aktual
          ? 'bg-[var(--cb-info-soft)] text-[var(--cb-info)]'
          : 'bg-[var(--cb-well)] text-[var(--cb-muted)]'
      }`}
    >
      {aktual ? 'Aktual' : 'Estimasi'}
    </span>
  );
}

export function KategoriPill({ kategori }: { kategori: string }) {
  const style =
    kategori === 'Khusus TI'
      ? 'bg-[var(--cb-up-soft)] text-[var(--cb-up)]'
      : kategori === 'Semi-Lintas'
        ? 'bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]'
        : 'bg-[var(--cb-down-soft)] text-[var(--cb-down)]';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style}`}>
      {kategori}
    </span>
  );
}

export function SkbPill({ tipe }: { tipe: SkbType }) {
  const isCat = tipe === 'cat';
  return (
    <span
      title={isCat ? 'SKB 100% CAT BKN tanpa tes non-CAT' : 'SKB gabungan CAT BKN + tes non-CAT / khusus'}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
        isCat
          ? 'bg-[var(--cb-info-soft)] text-[var(--cb-info)]'
          : 'bg-[var(--cb-mix-soft)] text-[var(--cb-mix)]'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isCat ? 'bg-[var(--cb-info)]' : 'bg-[var(--cb-mix)]'
        }`}
      />
      {SKB_LABEL[tipe]}
    </span>
  );
}

export function InstSkbPill({ catCount, mixCount }: { catCount: number; mixCount: number }) {
  if (catCount > 0 && mixCount > 0) {
    return (
      <span
        title="Sebagian besar formasi Full CAT; unit khusus (SMA Unggul Garuda) Campuran"
        className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-mix-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--cb-mix)]"
      >
        CAT / Campuran
      </span>
    );
  }
  return <SkbPill tipe={catCount > 0 ? 'cat' : 'mix'} />;
}

export function ProbBar({ calc }: { calc: CalcResult }) {
  const tier = ratioTier(calc.ratio);
  const scale = clamp((calc.prob * 2) / 100, 0.03, 1);
  return (
    <div className="min-w-[84px]" title="Skala batang 0–50%">
      <div className={`font-mono text-xs font-bold tabular-nums ${TIER_TEXT[tier]}`}>
        {probTxt(calc.prob)}
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--cb-well)]">
        <div
          className={`h-full origin-left rounded-full transition-transform duration-200 ${TIER_BAR[tier]}`}
          style={{ transform: `scaleX(${scale.toFixed(4)})` }}
        />
      </div>
    </div>
  );
}
