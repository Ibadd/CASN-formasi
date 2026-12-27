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
            className={`pointer-events-auto flex max-w-md items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium shadow-[var(--cb-shadow-pop)] ring-1 ${
              toast.kind === 'err'
                ? 'bg-[#3D1D18] text-[#FBECE8] ring-[#7D3A2D]'
                : toast.kind === 'warn'
                  ? 'bg-[#352811] text-[#FAF1DC] ring-[#73541D]'
                  : 'bg-[#16242D] text-[#F3F7F8] ring-white/12 dark:bg-[#E9EFF1] dark:text-[#0F171C] dark:ring-black/10'
            }`}
          >
            {toast.kind === 'err' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#ED9480]" />
            ) : toast.kind === 'warn' ? (
              <Info className="h-4 w-4 shrink-0 text-[#E6BE68]" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6FD1AE] dark:text-[#1E6D56]" />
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
                className="ml-1 shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-current transition-opacity hover:opacity-85 dark:bg-black/10"
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup notifikasi"
              className="ml-1 shrink-0 rounded-full p-1 opacity-75 transition-opacity hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
