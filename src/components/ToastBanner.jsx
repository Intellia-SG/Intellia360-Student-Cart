import React from 'react';
import { useCart } from '../context/CartContext.jsx';

export function ToastBanner() {
  const { toast, undoRemove, dismissToast } = useCart();

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-[#334155] bg-[#0F172A] px-4 py-3 text-sm font-semibold text-white shadow-xl fade-in-up"
    >
      <span className="flex-1">{toast.message}</span>
      <div className="flex items-center gap-2">
        {toast.canUndo && (
          <button
            type="button"
            onClick={undoRemove}
            className="min-h-[40px] rounded-xl bg-[#FBBF24] px-3.5 text-xs font-extrabold text-[#0F172A] transition hover:bg-[#F59E0B]"
          >
            Undo
          </button>
        )}
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={dismissToast}
          className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 text-xs font-bold text-slate-200 hover:bg-white/20"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
