import { clamp, probTxt, ratioTier, rtxt, SKB_LABEL } from '../lib/model';
import type { CalcResult, RatioTier, SkbType } from '../types';

const TIER_PILL: Record<RatioTier, string> = {
  g: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
  a: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200',
  r: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200',
};

const TIER_BAR: Record<RatioTier, string> = {
  g: 'bg-emerald-500',
  a: 'bg-amber-500',
  r: 'bg-rose-500',
};

export const TIER_TEXT: Record<RatioTier, string> = {
  g: 'text-emerald-700',
  a: 'text-amber-700',
  r: 'text-rose-700',
};

export function RatioBadge({ ratio, className = '' }: { ratio: number; className?: string }) {
  const tier = ratioTier(ratio);
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${TIER_PILL[tier]} ${className}`}
    >
      {rtxt(ratio)}
    </span>
  );
}

export function StatusBadge({ aktual }: { aktual: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
        aktual
          ? 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200'
          : 'bg-slate-100 text-slate-600'
      }`}
    >
      {aktual ? 'Aktual' : 'Estimasi'}
    </span>
  );
}

export function KategoriPill({ kategori }: { kategori: string }) {
  const style =
    kategori === 'Khusus TI'
      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80'
      : kategori === 'Semi-Lintas'
        ? 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200/80'
        : 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80';
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${style}`}>
      {kategori}
    </span>
  );
}

export function SkbPill({ tipe }: { tipe: SkbType }) {
  const isCat = tipe === 'cat';
  return (
    <span
      title={isCat ? 'SKB 100% CAT BKN tanpa tes non-CAT' : 'SKB gabungan CAT BKN + tes non-CAT / khusus'}
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
        isCat
          ? 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/80'
          : 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200/80'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${isCat ? 'bg-sky-500' : 'bg-violet-500'}`} />
      {SKB_LABEL[tipe]}
    </span>
  );
}

export function InstSkbPill({ catCount, mixCount }: { catCount: number; mixCount: number }) {
  if (catCount > 0 && mixCount > 0) {
    return (
      <span
        title="Sebagian besar formasi Full CAT; unit khusus (SMA Unggul Garuda) Campuran"
        className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200/80"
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
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
        <div
          className={`h-full origin-left rounded-full transition-transform duration-200 ${TIER_BAR[tier]}`}
          style={{ transform: `scaleX(${scale.toFixed(4)})` }}
        />
      </div>
    </div>
  );
}
