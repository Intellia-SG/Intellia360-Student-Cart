import React, { useEffect, useRef } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { useRouter } from '../context/RouterContext.jsx';
import { MAX_CHILD_SEATS, formatMoney } from '../utils/pricing.js';

const PASTEL_TILES = [
  'bg-gradient-to-br from-[#E0F2FE] to-[#EDE9FE]',
  'bg-gradient-to-br from-[#DCFCE7] to-[#E0F2FE]',
  'bg-gradient-to-br from-[#FCE7F3] to-[#EDE9FE]',
];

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
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDrawer();
      }}
    >
      <aside
        ref={drawerRef}
        className="flex h-[100dvh] w-full flex-col border-l border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] shadow-2xl sm:max-w-md"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#F1F5F9] bg-[#FFFFFF] px-4 py-4 sm:px-5">
          <div>
            <p className="i360-eyebrow">Your Learning Bag</p>
            <h2 id="cart-drawer-title" className="font-heading text-xl font-extrabold text-[#0F172A]">
              Cart <span className="text-[#6366F1]">({totals.totalItemCount})</span>
            </h2>
            <p className="text-xs font-semibold text-[#64748B]">
              {totals.country.flag} {totals.country.name} · {totals.country.currency}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Close cart drawer"
            onClick={closeDrawer}
            className="tap-target flex items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-base font-bold text-[#0F172A] transition hover:bg-[#E2E8F0]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            ✕
          </button>
        </div>

        {/* Drawer Body (#F8FAFC item list area) */}
        <div className="flex-1 overflow-y-auto bg-[#F8FAFC] px-4 py-4 sm:px-5">
          {totals.pricedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-8 text-center">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#E0F2FE] text-4xl shadow-sm">
                🛒
              </div>
              <h3 className="font-heading text-xl font-extrabold text-[#0F172A]">
                Your cart is empty
              </h3>
              <p className="mt-1.5 mb-6 max-w-xs text-sm font-medium text-[#64748B]">
                Explore LKG–Grade 12 math programs, Plus & Ultra memberships, or the IntelliaPlay arena.
              </p>
              <div className="flex w-full max-w-xs flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => goTo('/courses')}
                  className="min-h-[48px] w-full rounded-xl bg-[#2563EB] px-5 font-heading text-sm font-bold text-white shadow-sm transition hover:bg-[#1D4ED8]"
                >
                  Browse LKG–12 Courses →
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/pricing')}
                  className="min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-5 font-heading text-sm font-bold text-[#0F172A] transition hover:bg-[#F1F5F9]"
                >
                  Compare Plus & Ultra Plans
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {totals.hasTrialEligibleItems && (
                <div className="rounded-2xl border border-[#BBF7D0] bg-[#DCFCE7]/60 px-3.5 py-2.5 text-xs font-bold text-[#166534]">
                  ✨ 3-Day Free Trial eligible on Auto-Renew items — {formatMoney(0, countryCode)} due today for trial plans.
                </div>
              )}

              {totals.pricedItems.map((item, idx) => (
                <div
                  key={item.catalogId}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                          PASTEL_TILES[idx % PASTEL_TILES.length]
                        }`}
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg shadow-sm">
                          {item.icon}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-heading text-sm font-extrabold text-[#0F172A] leading-snug sm:text-base">
                          {item.title}
                        </h3>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {item.trialEligible ? (
                            <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#16A34A]">
                              3-Day Free Trial
                            </span>
                          ) : (
                            <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-bold text-[#B45309]">
                              Pay Once
                            </span>
                          )}
                          {item.familySavings > 0 && (
                            <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[11px] font-bold text-[#6366F1]">
                              Family −{formatMoney(item.familySavings, countryCode)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => removeItem(item.catalogId)}
                      className="min-h-[48px] min-w-[48px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-sm font-bold text-[#64748B] transition hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                    >
                      🗑
                    </button>
                  </div>

                  {/* Quick controls */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3">
                    {item.kind !== 'addon' && (
                      <div className="flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                        {['plus', 'ultra'].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => updateItem(item.catalogId, { tier: t })}
                            className={`min-h-[34px] rounded-full px-3 text-xs font-bold capitalize transition ${
                              item.tier === t
                                ? 'i360-pill-active shadow-sm'
                                : 'text-[#334155] hover:text-[#0F172A]'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                      {['monthly', 'annual'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateItem(item.catalogId, { billingCycle: c })}
                          className={`min-h-[34px] rounded-full px-3 text-xs font-bold capitalize transition ${
                            item.billingCycle === c
                              ? 'bg-[#0F172A] text-white'
                              : 'text-[#334155] hover:text-[#0F172A]'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>

                    {/* Child Seats +/- */}
                    <div className="flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-1">
                      <button
                        type="button"
                        aria-label="Decrease child seats"
                        disabled={item.childSeats <= 1}
                        onClick={() =>
                          updateItem(item.catalogId, { childSeats: item.childSeats - 1 })
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-sm font-bold text-[#0F172A] disabled:opacity-35"
                      >
                        −
                      </button>
                      <span className="min-w-[54px] text-center text-xs font-bold text-[#0F172A]">
                        {item.childSeats} {item.childSeats === 1 ? 'Child' : 'Kids'}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase child seats"
                        disabled={item.childSeats >= MAX_CHILD_SEATS}
                        onClick={() =>
                          updateItem(item.catalogId, { childSeats: item.childSeats + 1 })
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-sm font-bold text-[#0F172A] disabled:opacity-35"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Bundle IntelliaPlay toggle */}
                  {item.kind !== 'addon' && (
                    <label className="mt-2.5 flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#334155]">
                      <span>🎮 Bundle IntelliaPlay (Save 25%)</span>
                      <input
                        type="checkbox"
                        checked={Boolean(item.includeIntelliaPlay)}
                        onChange={(e) =>
                          updateItem(item.catalogId, {
                            includeIntelliaPlay: e.target.checked,
                          })
                        }
                        className="h-5 w-5 accent-[#2563EB]"
                      />
                    </label>
                  )}

                  <div className="mt-2.5 flex items-center justify-between border-t border-[#F1F5F9] pt-2.5 text-sm font-bold">
                    <span className="text-xs font-semibold text-[#64748B]">
                      {item.billingCycle === 'annual' ? 'Billed yearly' : 'Billed monthly'}
                    </span>
                    <span className="font-heading text-base font-extrabold text-[#0F172A]">
                      {formatMoney(item.netBeforePromo, countryCode)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Drawer Footer */}
        {totals.pricedItems.length > 0 && (
          <div className="border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 py-4 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.1)] sm:px-5">
            <div className="mb-3 space-y-1.5 text-xs font-semibold">
              {totals.totalSavings > 0 && (
                <div className="flex justify-between font-bold text-[#16A34A]">
                  <span>Family & Promo Savings</span>
                  <span>−{formatMoney(totals.totalSavings, countryCode)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#64748B]">
                <span>{totals.taxLabel}</span>
                <span>{formatMoney(totals.taxAmount, countryCode)}</span>
              </div>
              <div className="flex justify-between border-t border-[#F1F5F9] pt-2 text-base font-extrabold text-[#0F172A]">
                <span>Plan Total</span>
                <span className="font-heading text-[#0F172A]">
                  {formatMoney(totals.totalAmount, countryCode)}
                </span>
              </div>
              <div className="flex justify-between text-xs font-bold text-[#16A34A]">
                <span>Due Today</span>
                <span>{formatMoney(totals.dueToday, countryCode)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => goTo('/cart')}
                className="min-h-[48px] rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 font-heading text-sm font-bold text-[#0F172A] transition hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                Full Cart
              </button>
              <button
                type="button"
                onClick={() => goTo('/checkout')}
                className="min-h-[48px] rounded-xl bg-[#2563EB] px-4 font-heading text-sm font-bold text-white shadow-sm transition hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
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
