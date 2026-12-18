import React, { useEffect, useRef } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { useRouter } from '../context/RouterContext.jsx';
import { MAX_CHILD_SEATS, formatMoney } from '../utils/pricing.js';

export function CartDrawer() {
  const {
    cartState,
    totals,
    isDrawerOpen,
    closeDrawer,
    updateItem,
    removeItem,
  } = useCart();
  const { navigate } = useRouter();
  const drawerRef = useRef(null);
  const closeBtnRef = useRef(null);

  // Esc key & Tab focus trap while drawer is open
  useEffect(() => {
    if (!isDrawerOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setTimeout(() => closeBtnRef.current?.focus(), 10);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer();
        return;
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const countryCode = cartState.countryCode;

  const goTo = (path) => {
    closeDrawer();
    navigate(path);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDrawer();
      }}
    >
      <aside
        ref={drawerRef}
        className="flex h-[100dvh] w-full flex-col border-l border-purple-400/35 bg-[#12072f] text-white shadow-2xl sm:max-w-md"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3.5 sm:px-5">
          <div>
            <h2 id="cart-drawer-title" className="font-display text-xl font-black text-white">
              Your Learning Cart ({totals.totalItemCount})
            </h2>
            <p className="text-xs font-bold text-purple-200/80">
              {totals.country.flag} {totals.country.name} · {totals.country.currency}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Close cart drawer"
            onClick={closeDrawer}
            className="tap-target flex items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-lg font-black text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            ✕
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {totals.pricedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-8">
              <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full border-2 border-purple-400/40 bg-purple-950/60 text-4xl">
                🛒
              </div>
              <h3 className="font-display text-xl font-black text-white mb-1">
                Your cart is empty
              </h3>
              <p className="mb-6 max-w-xs text-sm font-semibold text-slate-300">
                Explore LKG–Grade 12 math programs, Plus & Ultra memberships, or the IntelliaPlay arena!
              </p>
              <div className="flex w-full max-w-xs flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => goTo('/courses')}
                  className="min-h-[48px] w-full rounded-full bg-amber-400 px-5 font-display text-sm font-black text-[#12072f] shadow-lg transition hover:brightness-105"
                >
                  Browse LKG–12 Courses
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/pricing')}
                  className="min-h-[48px] w-full rounded-full border border-white/25 bg-white/10 px-5 font-display text-sm font-black text-white transition hover:bg-white/15"
                >
                  Compare Plus & Ultra Plans
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {totals.hasTrialEligibleItems && (
                <div className="rounded-2xl border border-emerald-400/40 bg-emerald-950/50 px-3.5 py-2.5 text-xs font-extrabold text-emerald-200">
                  ✨ 3-Day Free Trial eligible on Auto-Renew items — ₹0 / $0 due today for trial plans!
                </div>
              )}

              {totals.pricedItems.map((item) => (
                <div
                  key={item.catalogId}
                  className="rounded-2xl border border-purple-400/30 bg-[#1a0d3f]/95 p-3.5 shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-900/70 text-xl">
                        {item.icon}
                      </span>
                      <div>
                        <h3 className="font-display text-base font-black text-white leading-tight">
                          {item.title}
                        </h3>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {item.trialEligible ? (
                            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-extrabold text-emerald-300">
                              3-Day Free Trial
                            </span>
                          ) : (
                            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-extrabold text-amber-200">
                              Pay Once
                            </span>
                          )}
                          {item.familySavings > 0 && (
                            <span className="rounded-full bg-purple-500/30 px-2 py-0.5 text-[11px] font-extrabold text-purple-200">
                              Family -{formatMoney(item.familySavings, countryCode)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => removeItem(item.catalogId)}
                      className="min-h-[48px] min-w-[48px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-sm font-bold text-slate-400 hover:bg-white/10 hover:text-rose-300"
                    >
                      🗑
                    </button>
                  </div>

                  {/* Quick controls */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                    {item.kind !== 'addon' && (
                      <div className="flex items-center gap-1 rounded-xl bg-black/25 p-1">
                        {['plus', 'ultra'].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => updateItem(item.catalogId, { tier: t })}
                            className={`min-h-[36px] rounded-lg px-2.5 text-xs font-extrabold capitalize transition ${
                              item.tier === t
                                ? 'bg-amber-400 text-[#12072f]'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-1 rounded-xl bg-black/25 p-1">
                      {['monthly', 'annual'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateItem(item.catalogId, { billingCycle: c })}
                          className={`min-h-[36px] rounded-lg px-2.5 text-xs font-extrabold capitalize transition ${
                            item.billingCycle === c
                              ? 'bg-purple-500 text-white'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>

                    {/* Child Seats +/- */}
                    <div className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/25 px-2 py-1">
                      <button
                        type="button"
                        aria-label="Decrease child seats"
                        disabled={item.childSeats <= 1}
                        onClick={() =>
                          updateItem(item.catalogId, { childSeats: item.childSeats - 1 })
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-sm font-black text-white disabled:opacity-35"
                      >
                        −
                      </button>
                      <span className="min-w-[54px] text-center text-xs font-extrabold text-white">
                        {item.childSeats} {item.childSeats === 1 ? 'Child' : 'Kids'}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase child seats"
                        disabled={item.childSeats >= MAX_CHILD_SEATS}
                        onClick={() =>
                          updateItem(item.catalogId, { childSeats: item.childSeats + 1 })
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-sm font-black text-white disabled:opacity-35"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Bundle IntelliaPlay toggle */}
                  {item.kind !== 'addon' && (
                    <label className="mt-2.5 flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-black/20 px-3 py-1.5 text-xs font-bold text-slate-200">
                      <span>🎮 Bundle IntelliaPlay (Save 25%)</span>
                      <input
                        type="checkbox"
                        checked={Boolean(item.includeIntelliaPlay)}
                        onChange={(e) =>
                          updateItem(item.catalogId, {
                            includeIntelliaPlay: e.target.checked,
                          })
                        }
                        className="h-5 w-5 accent-amber-400"
                      />
                    </label>
                  )}

                  <div className="mt-2.5 flex items-center justify-between text-sm font-black">
                    <span className="text-xs font-bold text-slate-300">
                      {item.billingCycle === 'annual' ? 'Billed yearly' : 'Billed monthly'}
                    </span>
                    <span className="font-display text-base text-amber-300">
                      {formatMoney(item.netBeforePromo, countryCode)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {totals.pricedItems.length > 0 && (
          <div className="border-t border-white/15 bg-[#0f0628] px-4 py-4 sm:px-5">
            <div className="mb-3 space-y-1 text-xs font-bold">
              {totals.totalSavings > 0 && (
                <div className="flex justify-between text-emerald-300">
                  <span>Family & Promo Savings</span>
                  <span>−{formatMoney(totals.totalSavings, countryCode)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-300">
                <span>{totals.taxLabel}</span>
                <span>{formatMoney(totals.taxAmount, countryCode)}</span>
              </div>
              <div className="flex justify-between pt-1 text-base font-black text-white">
                <span>Plan Total</span>
                <span className="font-display text-amber-300">
                  {formatMoney(totals.totalAmount, countryCode)}
                </span>
              </div>
              <div className="flex justify-between text-xs font-extrabold text-emerald-300">
                <span>Due Today</span>
                <span>{formatMoney(totals.dueToday, countryCode)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => goTo('/cart')}
                className="min-h-[48px] rounded-full border-2 border-white/25 bg-white/10 px-4 font-display text-sm font-black text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                Full Cart
              </button>
              <button
                type="button"
                onClick={() => goTo('/checkout')}
                className="min-h-[48px] rounded-full bg-amber-400 px-4 font-display text-sm font-black text-[#12072f] shadow-lg transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Checkout →
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
