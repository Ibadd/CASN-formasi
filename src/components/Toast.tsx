import { AnimatePresence, m } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastItem } from '../types';

export function Toast({
  toast,
  onClose,
}: {
  toast: ToastItem | null;
  onClose: () => void;
}) {
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-safe z-50 flex justify-center lg:inset-x-auto lg:right-6 lg:justify-end">
      <AnimatePresence mode="wait">
        {toast && (
          <m.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            role={toast.kind === 'err' || toast.kind === 'warn' ? 'alert' : 'status'}
            aria-live="polite"
            className={`pointer-events-auto flex max-w-md items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ring-1 ${
              toast.kind === 'err'
                ? 'bg-rose-950 text-rose-50 ring-rose-800'
                : toast.kind === 'warn'
                  ? 'bg-amber-950 text-amber-50 ring-amber-800'
                  : 'bg-slate-900 text-white ring-slate-800'
            }`}
          >
            {toast.kind === 'err' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            ) : toast.kind === 'warn' ? (
              <Info className="h-4 w-4 shrink-0 text-amber-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            )}
            <span className="leading-snug">{toast.msg}</span>
            {toast.actionLabel && toast.actionFn && (
              <button
                type="button"
                onClick={() => {
                  const fn = toast.actionFn;
                  onClose();
                  fn?.();
                }}
                className="ml-1 shrink-0 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/25"
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup notifikasi"
              className="ml-1 shrink-0 rounded-lg p-1 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
