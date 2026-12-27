import { flushSync } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import { Moon, Sun } from 'lucide-react';

type Theme = 'light' | 'dark';

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

export interface ThemeRevealToggleProps {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  duration?: number;
  className?: string;
}

/**
 * Corbel circular-reveal theme toggle adapted for LazyMotion strict mode (`m.*`).
 * Uses View Transitions API and falls back to an instant switch when unsupported
 * or when prefers-reduced-motion is active.
 */
export function ThemeRevealToggle({
  theme,
  onThemeChange,
  duration = 580,
  className = '',
}: ThemeRevealToggleProps) {
  const dark = theme === 'dark';

  const handleClick = (btn: HTMLButtonElement) => {
    const next: Theme = dark ? 'light' : 'dark';
    const doc = document as ViewTransitionDoc;
    if (
      !doc.startViewTransition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      onThemeChange(next);
      return;
    }

    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const end = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    doc
      .startViewTransition(() => {
        flushSync(() => {
          onThemeChange(next);
        });
      })
      .ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${end}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration,
            easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {
        // Reveal animation is purely progressive enhancement
      });
  };

  return (
    <m.button
      type="button"
      onClick={(e) => handleClick(e.currentTarget)}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.93 }}
      transition={{ duration: 0.16 }}
      aria-label={dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
      aria-pressed={dark}
      title={dark ? 'Mode terang' : 'Mode gelap'}
      className={`relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--cb-glass-2)] text-[var(--cb-text)] shadow-[inset_0_0_0_1px_var(--cb-line-2)] transition-colors hover:bg-[var(--cb-glass-3)] ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <m.span
          key={dark ? 'sun' : 'moon'}
          initial={{ y: 14, rotate: -75, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -14, rotate: 75, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className="grid place-items-center"
        >
          {dark ? (
            <Sun className="h-4 w-4 text-[var(--cb-warn)]" />
          ) : (
            <Moon className="h-4 w-4 text-[var(--cb-primary-ink)]" />
          )}
        </m.span>
      </AnimatePresence>
    </m.button>
  );
}
