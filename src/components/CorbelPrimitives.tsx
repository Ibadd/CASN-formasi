import { useEffect, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { animate, m, useMotionValue, useReducedMotion, useTransform } from 'motion/react';

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Animated number count-up compatible with <LazyMotion features={domAnimation} strict>.
 */
export function Count({
  value,
  format,
  duration = 0.85,
  delay = 0,
  className,
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? value : 0);
  const text = useTransform(mv, (v) => format(v));

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, {
      duration,
      delay,
      ease: [0.33, 1, 0.68, 1],
    });
    return () => controls.stop();
  }, [value, duration, delay, reduce, mv]);

  return <m.span className={className}>{text}</m.span>;
}

/**
 * Equal-column Corbel sliding-pill segmented control (LazyMotion strict safe).
 */
export function Segmented<T extends string>({
  items,
  value,
  onChange,
  label,
  small = false,
  tabs = false,
  fullWidth = false,
  counts,
  className = '',
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  small?: boolean;
  tabs?: boolean;
  fullWidth?: boolean;
  counts?: Partial<Record<T, number>>;
  className?: string;
}) {
  const activeIndex = Math.max(
    0,
    items.findIndex((x) => x.id === value),
  );

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextIdx = (activeIndex + (e.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length;
    const next = items[nextIdx];
    if (!next) return;
    onChange(next.id);
    const btn = e.currentTarget.querySelectorAll('button')[nextIdx];
    btn?.focus();
  };

  return (
    <div
      role={tabs ? 'tablist' : 'group'}
      aria-label={label}
      onKeyDown={onKeyDown}
      className={`cb-well relative auto-cols-fr grid-flow-col rounded-full p-[3px] ${
        fullWidth ? 'grid w-full' : 'inline-grid'
      } ${className}`}
    >
      <span
        className="pointer-events-none absolute inset-y-[3px] left-[3px]"
        style={{ width: `calc((100% - 6px) / ${items.length})` }}
        aria-hidden="true"
      >
        <m.span
          className="block h-full rounded-full bg-[var(--cb-glass-3)] shadow-[0_2px_8px_rgba(22,36,45,0.10)] dark:bg-white/14 dark:shadow-[0_2px_10px_rgba(0,0,0,0.35)]"
          initial={false}
          animate={{ x: `${activeIndex * 100}%` }}
          transition={{ duration: 0.36, ease: EXPO }}
        />
      </span>

      {items.map((it) => {
        const on = it.id === value;
        const n = counts?.[it.id];
        return (
          <button
            key={it.id}
            type="button"
            role={tabs ? 'tab' : undefined}
            aria-selected={tabs ? on : undefined}
            aria-pressed={tabs ? undefined : on}
            tabIndex={tabs && !on ? -1 : 0}
            onClick={() => onChange(it.id)}
            className={`relative z-[1] inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold transition-colors ${
              small ? 'h-7 px-2.5 text-[11px]' : 'h-8 px-3 text-xs'
            } ${on ? 'text-[var(--cb-text)]' : 'text-[var(--cb-muted)] hover:text-[var(--cb-text)]'}`}
          >
            <span>{it.label}</span>
            {n !== undefined && (
              <span
                className={`min-w-[18px] rounded-full px-1.5 text-center font-mono text-[10px] font-bold leading-4 transition-colors ${
                  on
                    ? 'bg-[var(--cb-primary-soft)] text-[var(--cb-primary-ink)]'
                    : 'bg-[var(--cb-well)] text-[var(--cb-faint)]'
                }`}
              >
                {n.toLocaleString('id-ID')}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
