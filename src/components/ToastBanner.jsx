import React from 'react';
import { useCart } from '../context/CartContext.jsx';

export function ToastBanner() {
  const { toast, undoRemove, dismissToast } = useCart();

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border-2 border-purple-300/40 bg-[#1b0c42]/95 px-4 py-3 text-sm font-extrabold text-white shadow-2xl backdrop-blur-md fade-in-up"
    >
      <span className="flex-1">{toast.message}</span>
      <div className="flex items-center gap-2">
        {toast.canUndo && (
          <button
            type="button"
            onClick={undoRemove}
            className="min-h-[40px] rounded-xl bg-amber-400 px-3 text-xs font-black text-[#12072f] transition hover:brightness-105"
          >
            Undo
          </button>
        )}
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={dismissToast}
          className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 text-xs font-black text-slate-200 hover:bg-white/20"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
