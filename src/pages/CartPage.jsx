import React, { useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { useRouter } from '../context/RouterContext.jsx';
import { ADDONS } from '../data/catalog.js';
import { COUNTRIES, MAX_CHILD_SEATS, formatMoney } from '../utils/pricing.js';

export function CartPage() {
  const {
    cartState,
    totals,
    storageError,
    hasIntelliaPlayInOrder,
    addItem,
    updateItem,
    removeItem,
    saveForLater,
    moveToCart,
    removeSavedItem,
    setCountryCode,
    applyPromoCode,
    clearPromoCode,
  } = useCart();
  const { navigate } = useRouter();

  const [promoInput, setPromoInput] = useState(cartState.promoCode || '');
  const countryCode = cartState.countryCode;

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    applyPromoCode(promoInput);
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-black text-white sm:text-4xl">
            Shopping Cart
          </h1>
          <p className="text-sm font-bold text-slate-300">
            Review courses, adjust family seats (up to 4 children), and apply promo codes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/courses')}
          className="min-h-[48px] rounded-full border border-white/20 bg-white/10 px-5 font-display text-xs font-black text-white hover:bg-white/15"
        >
          ← Continue Browsing
        </button>
      </div>

      {storageError && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-rose-400/50 bg-rose-950/60 px-4 py-3 text-sm font-bold text-rose-200"
        >
          ⚠️ {storageError}
        </div>
      )}

      {totals.pricedItems.length === 0 ? (
        <div className="glass-card mx-auto max-w-xl items-center border-purple-400/35 p-8 text-center">
          <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full border-2 border-purple-400/40 bg-purple-950/70 text-5xl">
            🛒
          </div>
          <h2 className="font-display text-2xl font-black text-white">
            Your Cart Is Empty
          </h2>
          <p className="mt-2 max-w-md text-sm font-semibold text-slate-300">
            Start with any LKG–Grade 12 program or compare Plus & Ultra memberships with a 3-day free trial.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/courses')}
              className="min-h-[48px] rounded-full bg-amber-400 px-6 font-display text-sm font-black text-[#12072f]"
            >
              Browse Courses
            </button>
            <button
              type="button"
              onClick={() => navigate('/pricing')}
              className="min-h-[48px] rounded-full border border-white/25 bg-white/10 px-6 font-display text-sm font-black text-white"
            >
              View Pricing
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left: Line Items + Upsell */}
          <div className="space-y-4 lg:col-span-2">
            {totals.pricedItems.map((item) => (
              <article
                key={item.catalogId}
                className="rounded-3xl border-2 border-purple-400/35 bg-[#160b38]/95 p-5 shadow-xl"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-purple-900/70 text-2xl">
                      {item.icon}
                    </span>
                    <div>
                      <h2 className="font-display text-xl font-black text-white">
                        {item.title}
                      </h2>
                      <div className="mt-1 flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-black ${
                            item.trialEligible
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-200'
                          }`}
                        >
                          {item.trialEligible
                            ? '✓ 3-Day Free Trial Eligible'
                            : 'Pay Once (No Trial)'}
                        </span>
                        {item.familySavings > 0 && (
                          <span className="rounded-full bg-purple-500/30 px-2.5 py-0.5 text-xs font-black text-purple-200">
                            Family Saved {formatMoney(item.familySavings, countryCode)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-display text-2xl font-black text-amber-300">
                      {formatMoney(item.netBeforePromo, countryCode)}
                    </div>
                    <div className="text-xs font-bold text-slate-300">
                      {item.billingCycle === 'annual' ? 'per year' : 'per month'}
                    </div>
                  </div>
                </div>

                {/* Line-item controls */}
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-2 xl:grid-cols-4">
                  {/* Tier */}
                  {item.kind !== 'addon' && (
                    <div>
                      <span className="mb-1 block text-[11px] font-black uppercase text-slate-300">
                        Tier
                      </span>
                      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-black/30 p-1">
                        {['plus', 'ultra'].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => updateItem(item.catalogId, { tier: t })}
                            className={`min-h-[40px] rounded-xl text-xs font-black capitalize ${
                              item.tier === t
                                ? 'bg-amber-400 text-[#12072f]'
                                : 'text-slate-300'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Billing Cycle */}
                  <div>
                    <span className="mb-1 block text-[11px] font-black uppercase text-slate-300">
                      Cycle
                    </span>
                    <div className="grid grid-cols-2 gap-1 rounded-2xl bg-black/30 p-1">
                      {['monthly', 'annual'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateItem(item.catalogId, { billingCycle: c })}
                          className={`min-h-[40px] rounded-xl text-xs font-black capitalize ${
                            item.billingCycle === c
                              ? 'bg-purple-500 text-white'
                              : 'text-slate-300'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Billing Mode */}
                  <div>
                    <span className="mb-1 block text-[11px] font-black uppercase text-slate-300">
                      Billing Mode
                    </span>
                    <div className="grid grid-cols-2 gap-1 rounded-2xl bg-black/30 p-1">
                      {[
                        { id: 'auto_renew', label: 'Auto' },
                        { id: 'pay_once', label: 'Once' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => updateItem(item.catalogId, { billingMode: m.id })}
                          className={`min-h-[40px] rounded-xl text-xs font-black ${
                            item.billingMode === m.id
                              ? 'bg-emerald-400 text-[#082015]'
                              : 'text-slate-300'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Child Seats */}
                  <div>
                    <span className="mb-1 block text-[11px] font-black uppercase text-slate-300">
                      Child Seats (1–4)
                    </span>
                    <div className="flex min-h-[48px] items-center justify-between rounded-2xl border border-white/15 bg-black/30 px-2">
                      <button
                        type="button"
                        aria-label={`Decrease seats for ${item.title}`}
                        disabled={item.childSeats <= 1}
                        onClick={() =>
                          updateItem(item.catalogId, { childSeats: item.childSeats - 1 })
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 font-black text-white disabled:opacity-35"
                      >
                        −
                      </button>
                      <span className="text-xs font-black text-white">
                        {item.childSeats} {item.childSeats === 1 ? 'Child' : 'Kids'}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase seats for ${item.title}`}
                        disabled={item.childSeats >= MAX_CHILD_SEATS}
                        onClick={() =>
                          updateItem(item.catalogId, { childSeats: item.childSeats + 1 })
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 font-black text-white disabled:opacity-35"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Bundle IntelliaPlay + Save for Later / Remove */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                  {item.kind !== 'addon' ? (
                    <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-black/25 px-3 text-xs font-extrabold text-slate-200">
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
                      <span>
                        🎮 Bundle IntelliaPlay Arena (Save 25%)
                      </span>
                    </label>
                  ) : (
                    <span className="text-xs font-bold text-emerald-300">
                      Standalone Add-On · Works across all linked children
                    </span>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveForLater(item.catalogId)}
                      className="min-h-[44px] rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-extrabold text-slate-200 hover:bg-white/10"
                    >
                      Save for Later
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.catalogId)}
                      className="min-h-[44px] rounded-xl border border-rose-400/30 bg-rose-950/40 px-3 text-xs font-extrabold text-rose-200 hover:bg-rose-900/50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}

            {/* Recommended Add-On Upsell */}
            {!hasIntelliaPlayInOrder && (
              <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border-2 border-emerald-400/45 bg-emerald-950/35 p-5 sm:flex-row sm:items-center">
                <div>
                  <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-black text-emerald-300">
                    Recommended Add-On
                  </span>
                  <h3 className="mt-1 font-display text-lg font-black text-white">
                    🎮 Add {ADDONS.intelliaPlay.name} Arena
                  </h3>
                  <p className="text-xs font-semibold text-emerald-100/90">
                    Boost engagement with daily quest maps, speed math battles, and trophies.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addItem({
                      id: ADDONS.intelliaPlay.id,
                      catalogId: ADDONS.intelliaPlay.id,
                      kind: 'addon',
                      title: ADDONS.intelliaPlay.name,
                      billingCycle: totals.pricedItems[0]?.billingCycle || 'annual',
                      billingMode: 'auto_renew',
                      childSeats: totals.totalSeatCount || 1,
                      icon: ADDONS.intelliaPlay.icon,
                    })
                  }
                  className="min-h-[48px] shrink-0 rounded-full bg-emerald-400 px-5 font-display text-xs font-black text-[#082015]"
                >
                  + Add IntelliaPlay
                </button>
              </div>
            )}
          </div>

          {/* Right: Order Summary */}
          <aside className="h-fit rounded-3xl border-2 border-purple-400/40 bg-[#160b38]/95 p-5 shadow-2xl">
            <h2 className="font-display text-2xl font-black text-white">Order Summary</h2>

            {/* Country Switcher */}
            <div className="mt-4">
              <label
                htmlFor="cart-country-select"
                className="mb-1 block text-xs font-black uppercase text-amber-300"
              >
                Billing Country / Currency
              </label>
              <select
                id="cart-country-select"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-white/20 bg-[#0d0524] px-3 text-sm font-extrabold text-white"
              >
                {Object.values(COUNTRIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.name} ({c.currency})
                  </option>
                ))}
              </select>
            </div>

            {/* Promo Code */}
            <form onSubmit={handlePromoSubmit} className="mt-4">
              <label
                htmlFor="promo-code-input"
                className="mb-1 block text-xs font-black uppercase text-amber-300"
              >
                Promo Code
              </label>
              <div className="flex gap-2">
                <input
                  id="promo-code-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="WELCOME20, FAMILY10..."
                  className="min-h-[48px] flex-1 rounded-2xl border border-white/20 bg-[#0d0524] px-3 text-sm font-bold uppercase text-white placeholder-slate-400 outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="min-h-[48px] rounded-2xl bg-purple-600 px-4 font-display text-xs font-black text-white hover:bg-purple-500"
                >
                  Apply
                </button>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {['WELCOME20', 'FAMILY10', 'SAVE15', 'PLAYFREE'].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setPromoInput(code);
                      applyPromoCode(code);
                    }}
                    className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-black text-purple-200 hover:bg-white/15"
                  >
                    {code}
                  </button>
                ))}
              </div>

              {cartState.promoCode && totals.promoResult.valid && (
                <div className="mt-2 flex items-center justify-between rounded-xl border border-emerald-400/40 bg-emerald-950/50 px-3 py-2 text-xs font-extrabold text-emerald-200">
                  <span>✓ {totals.promoResult.label}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPromoInput('');
                      clearPromoCode();
                    }}
                    className="text-rose-200 underline"
                  >
                    Remove
                  </button>
                </div>
              )}

              {cartState.promoCode && totals.promoResult.error && (
                <p role="alert" className="mt-2 text-xs font-extrabold text-rose-300">
                  {totals.promoResult.error}
                </p>
              )}
            </form>

            {/* Totals Breakdown */}
            <div className="mt-5 space-y-2 border-t border-white/15 pt-4 text-sm font-bold">
              <div className="flex justify-between text-slate-300">
                <span>Subtotal (before discounts)</span>
                <span>{formatMoney(totals.subtotalGross, countryCode)}</span>
              </div>
              {totals.familySavings > 0 && (
                <div className="flex justify-between text-emerald-300">
                  <span>Family Multi-Child Savings</span>
                  <span>−{formatMoney(totals.familySavings, countryCode)}</span>
                </div>
              )}
              {totals.bundleSavings > 0 && (
                <div className="flex justify-between text-emerald-300">
                  <span>IntelliaPlay Bundle Savings</span>
                  <span>−{formatMoney(totals.bundleSavings, countryCode)}</span>
                </div>
              )}
              {totals.promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-300">
                  <span>Promo ({totals.promoResult.code})</span>
                  <span>−{formatMoney(totals.promoDiscount, countryCode)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-300">
                <span>{totals.taxLabel}</span>
                <span>{formatMoney(totals.taxAmount, countryCode)}</span>
              </div>

              <div className="flex justify-between border-t border-white/15 pt-3 text-lg font-black text-white">
                <span>Plan Total</span>
                <span className="font-display text-amber-300">
                  {formatMoney(totals.totalAmount, countryCode)}
                </span>
              </div>

              <div className="flex justify-between rounded-2xl border border-emerald-400/35 bg-emerald-950/45 px-3 py-2.5 text-sm font-black text-emerald-200">
                <span>Due Today</span>
                <span>{formatMoney(totals.dueToday, countryCode)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-5 min-h-[52px] w-full rounded-full bg-amber-400 px-6 font-display text-base font-black text-[#12072f] shadow-lg transition hover:brightness-105"
            >
              Proceed to Checkout →
            </button>
          </aside>
        </div>
      )}

      {/* Saved for Later */}
      {cartState.savedForLater.length > 0 && (
        <section aria-label="Saved for Later" className="mt-10">
          <h2 className="mb-3 font-display text-2xl font-black text-white">
            Saved for Later ({cartState.savedForLater.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cartState.savedForLater.map((item) => (
              <div
                key={item.catalogId}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#160b38]/80 p-4"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{item.icon}</span>
                  <div>
                    <div className="font-display text-base font-black text-white">
                      {item.title}
                    </div>
                    <div className="text-xs font-bold text-slate-300">
                      {item.tier?.toUpperCase()} · {item.billingCycle} · {item.childSeats} seat
                      {item.childSeats > 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveToCart(item.catalogId)}
                    className="min-h-[40px] rounded-xl bg-amber-400 px-3 text-xs font-black text-[#12072f]"
                  >
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSavedItem(item.catalogId)}
                    className="text-xs font-bold text-slate-400 hover:text-rose-300"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
