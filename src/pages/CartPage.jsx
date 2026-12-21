import React, { useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { useRouter } from '../context/RouterContext.jsx';
import { ADDONS } from '../data/catalog.js';
import { COUNTRIES, MAX_CHILD_SEATS, formatMoney } from '../utils/pricing.js';

const ITEM_PASTELS = [
  'bg-gradient-to-br from-[#E0F2FE] to-[#EDE9FE]',
  'bg-gradient-to-br from-[#DCFCE7] to-[#E0F2FE]',
  'bg-gradient-to-br from-[#FCE7F3] to-[#EDE9FE]',
];

const CART_BENEFITS = [
  {
    icon: '🛡️',
    tint: 'bg-[#E0F2FE]',
    title: 'Safe & Secure',
    desc: 'Encrypted Razorpay checkout with parent-verified mandates.',
  },
  {
    icon: '✨',
    tint: 'bg-[#DCFCE7]',
    title: '3-Day Free Trial',
    desc: 'Zero charge today on Auto-Renew plans during your trial.',
  },
  {
    icon: '👨‍👩‍👧‍👦',
    tint: 'bg-[#EDE9FE]',
    title: 'Family Savings',
    desc: 'Automatic 20%–40% multi-child discount up to 4 seats.',
  },
  {
    icon: '🔄',
    tint: 'bg-[#FCE7F3]',
    title: 'Flexible Billing',
    desc: 'Switch Monthly/Annual, Plus/Ultra, or Pay Once anytime.',
  },
];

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
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="i360-eyebrow">Intellia360 Checkout Bag</p>
          <h1 className="mt-1 font-heading text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
            Your Learning <span className="text-[#6366F1]">Cart & Quests</span>
          </h1>
          <p className="mt-1 text-sm font-medium text-[#64748B]">
            Review courses, adjust family seats (up to 4 children), and apply promo codes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/courses')}
          className="min-h-[48px] rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-5 font-heading text-xs font-bold text-[#0F172A] shadow-sm transition hover:bg-[#F8FAFC]"
        >
          ← Continue Browsing
        </button>
      </div>

      {storageError && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-bold text-[#B91C1C]"
        >
          ⚠️ {storageError}
        </div>
      )}

      {totals.pricedItems.length === 0 ? (
        <div className="i360-cta-gradient mx-auto max-w-3xl rounded-3xl p-8 text-center text-white shadow-xl sm:p-10">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white text-4xl shadow-md">
            🛒
          </div>
          <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">
            Your Learning Cart Is Empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm font-medium text-blue-100 sm:text-base">
            Start with any LKG–Grade 12 program or compare Plus & Ultra memberships with a 3-day free trial.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/courses')}
              className="min-h-[48px] rounded-xl bg-[#FBBF24] px-6 font-heading text-sm font-extrabold text-[#0F172A] shadow-md transition hover:bg-[#F59E0B]"
            >
              Explore Courses →
            </button>
            <button
              type="button"
              onClick={() => navigate('/pricing')}
              className="min-h-[48px] rounded-xl border border-white/30 bg-white/10 px-6 font-heading text-sm font-bold text-white transition hover:bg-white/20"
            >
              View Pricing
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left: Line Items + Upsell */}
          <div className="space-y-4 lg:col-span-2">
            {totals.pricedItems.map((item, idx) => (
              <article
                key={item.catalogId}
                className="i360-card rounded-3xl p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    {/* Pastel Gradient Thumbnail Tile */}
                    <div
                      className={`relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl ${
                        ITEM_PASTELS[idx % ITEM_PASTELS.length]
                      }`}
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl shadow-sm">
                        {item.icon}
                      </span>
                      <span className="absolute bottom-1.5 left-1.5 rounded-full bg-white px-2 py-0.5 text-[9px] font-extrabold uppercase text-[#0F172A] shadow-sm">
                        {item.gradeCode || (item.kind === 'addon' ? 'Add-On' : 'Pack')}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-heading text-lg font-extrabold text-[#0F172A] sm:text-xl">
                        {item.title}
                      </h2>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            item.trialEligible
                              ? 'bg-[#DCFCE7] text-[#16A34A]'
                              : 'bg-[#FEF3C7] text-[#B45309]'
                          }`}
                        >
                          {item.trialEligible
                            ? '✓ 3-Day Free Trial Eligible'
                            : 'Pay Once (No Trial)'}
                        </span>
                        {item.familySavings > 0 && (
                          <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-xs font-bold text-[#6366F1]">
                            Family Saved {formatMoney(item.familySavings, countryCode)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-heading text-2xl font-extrabold text-[#0F172A]">
                      {formatMoney(item.netBeforePromo, countryCode)}
                    </div>
                    <div className="text-xs font-semibold text-[#64748B]">
                      {item.billingCycle === 'annual' ? 'per year' : 'per month'}
                    </div>
                  </div>
                </div>

                {/* Line-item controls */}
                <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#F1F5F9] pt-4 sm:grid-cols-2 xl:grid-cols-4">
                  {/* Tier */}
                  {item.kind !== 'addon' && (
                    <div>
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                        Tier
                      </span>
                      <div className="grid grid-cols-2 gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                        {['plus', 'ultra'].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => updateItem(item.catalogId, { tier: t })}
                            className={`min-h-[38px] rounded-full text-xs font-bold capitalize transition ${
                              item.tier === t
                                ? 'i360-pill-active shadow-sm'
                                : 'text-[#334155] hover:text-[#0F172A]'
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
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      Cycle
                    </span>
                    <div className="grid grid-cols-2 gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                      {['monthly', 'annual'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateItem(item.catalogId, { billingCycle: c })}
                          className={`min-h-[38px] rounded-full text-xs font-bold capitalize transition ${
                            item.billingCycle === c
                              ? 'bg-[#0F172A] text-white'
                              : 'text-[#334155] hover:text-[#0F172A]'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Billing Mode */}
                  <div>
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      Billing Mode
                    </span>
                    <div className="grid grid-cols-2 gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                      {[
                        { id: 'auto_renew', label: 'Auto' },
                        { id: 'pay_once', label: 'Once' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => updateItem(item.catalogId, { billingMode: m.id })}
                          className={`min-h-[38px] rounded-full text-xs font-bold transition ${
                            item.billingMode === m.id
                              ? 'bg-[#2563EB] text-white'
                              : 'text-[#334155] hover:text-[#0F172A]'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Child Seats */}
                  <div>
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      Child Seats (1–4)
                    </span>
                    <div className="flex min-h-[46px] items-center justify-between rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-2">
                      <button
                        type="button"
                        aria-label={`Decrease seats for ${item.title}`}
                        disabled={item.childSeats <= 1}
                        onClick={() =>
                          updateItem(item.catalogId, { childSeats: item.childSeats - 1 })
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] font-bold text-[#0F172A] disabled:opacity-35"
                      >
                        −
                      </button>
                      <span className="text-xs font-bold text-[#0F172A]">
                        {item.childSeats} {item.childSeats === 1 ? 'Child' : 'Kids'}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase seats for ${item.title}`}
                        disabled={item.childSeats >= MAX_CHILD_SEATS}
                        onClick={() =>
                          updateItem(item.catalogId, { childSeats: item.childSeats + 1 })
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] font-bold text-[#0F172A] disabled:opacity-35"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Bundle IntelliaPlay + Save for Later / Remove */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F5F9] pt-3.5">
                  {item.kind !== 'addon' ? (
                    <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#334155]">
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
                      <span>🎮 Bundle IntelliaPlay Arena (Save 25%)</span>
                    </label>
                  ) : (
                    <span className="text-xs font-bold text-[#16A34A]">
                      Standalone Add-On · Works across all linked children
                    </span>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveForLater(item.catalogId)}
                      className="min-h-[44px] rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-4 text-xs font-bold text-[#334155] transition hover:bg-[#F8FAFC]"
                    >
                      Save for Later
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.catalogId)}
                      className="min-h-[44px] rounded-full border border-[#FECACA] bg-[#FEF2F2] px-4 text-xs font-bold text-[#DC2626] transition hover:bg-[#FEE2E2]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}

            {/* Recommended Add-On Upsell Banner (Blue-to-Purple Gradient + Gold CTA) */}
            {!hasIntelliaPlayInOrder && (
              <div className="i360-cta-gradient flex flex-col items-start justify-between gap-4 rounded-3xl p-6 text-white shadow-lg sm:flex-row sm:items-center">
                <div>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white">
                    Recommended Add-On
                  </span>
                  <h3 className="mt-2 font-heading text-xl font-extrabold">
                    🎮 Add {ADDONS.intelliaPlay.name} Arena
                  </h3>
                  <p className="mt-1 text-xs font-medium text-blue-100 sm:text-sm">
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
                  className="min-h-[48px] shrink-0 rounded-xl bg-[#FBBF24] px-5 font-heading text-xs font-extrabold text-[#0F172A] shadow-md transition hover:bg-[#F59E0B]"
                >
                  + Add IntelliaPlay →
                </button>
              </div>
            )}
          </div>

          {/* Right: Sticky Order Summary Card */}
          <aside className="i360-card h-fit rounded-3xl p-6 lg:sticky lg:top-24">
            <p className="i360-eyebrow">Price Breakdown</p>
            <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#0F172A]">
              Order <span className="text-[#6366F1]">Summary</span>
            </h2>

            {/* Country Switcher */}
            <div className="mt-4">
              <label
                htmlFor="cart-country-select"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#64748B]"
              >
                Billing Country / Currency
              </label>
              <select
                id="cart-country-select"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 text-sm font-bold text-[#0F172A] shadow-sm outline-none focus:border-[#2563EB]"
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
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#64748B]"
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
                  className="min-h-[48px] flex-1 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 text-sm font-bold uppercase text-[#0F172A] placeholder-[#94A3B8] shadow-sm outline-none focus:border-[#2563EB]"
                />
                <button
                  type="submit"
                  className="min-h-[48px] rounded-2xl bg-[#0F172A] px-4 font-heading text-xs font-bold text-white transition hover:bg-[#1E293B]"
                >
                  Apply
                </button>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {['WELCOME20', 'FAMILY10', 'SAVE15', 'PLAYFREE'].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setPromoInput(code);
                      applyPromoCode(code);
                    }}
                    className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-bold text-[#334155] transition hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    {code}
                  </button>
                ))}
              </div>

              {cartState.promoCode && totals.promoResult.valid && (
                <div className="mt-2.5 flex items-center justify-between rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] px-3 py-2 text-xs font-bold text-[#16A34A]">
                  <span>✓ {totals.promoResult.label}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPromoInput('');
                      clearPromoCode();
                    }}
                    className="text-[#DC2626] underline"
                  >
                    Remove
                  </button>
                </div>
              )}

              {cartState.promoCode && totals.promoResult.error && (
                <p role="alert" className="mt-2 text-xs font-bold text-[#DC2626]">
                  {totals.promoResult.error}
                </p>
              )}
            </form>

            {/* Totals Breakdown */}
            <div className="mt-5 space-y-2.5 border-t border-[#F1F5F9] pt-4 text-sm font-semibold">
              <div className="flex justify-between text-[#64748B]">
                <span>Subtotal (before discounts)</span>
                <span className="text-[#0F172A]">{formatMoney(totals.subtotalGross, countryCode)}</span>
              </div>
              {totals.familySavings > 0 && (
                <div className="flex justify-between font-bold text-[#16A34A]">
                  <span>Family Multi-Child Savings</span>
                  <span>−{formatMoney(totals.familySavings, countryCode)}</span>
                </div>
              )}
              {totals.bundleSavings > 0 && (
                <div className="flex justify-between font-bold text-[#6366F1]">
                  <span>IntelliaPlay Bundle Savings</span>
                  <span>−{formatMoney(totals.bundleSavings, countryCode)}</span>
                </div>
              )}
              {totals.promoDiscount > 0 && (
                <div className="flex justify-between font-bold text-[#16A34A]">
                  <span>Promo ({totals.promoResult.code})</span>
                  <span>−{formatMoney(totals.promoDiscount, countryCode)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#64748B]">
                <span>{totals.taxLabel}</span>
                <span className="text-[#0F172A]">{formatMoney(totals.taxAmount, countryCode)}</span>
              </div>

              <div className="flex justify-between border-t border-[#F1F5F9] pt-3 text-lg font-extrabold text-[#0F172A]">
                <span>Plan Total</span>
                <span className="font-heading text-[#0F172A]">
                  {formatMoney(totals.totalAmount, countryCode)}
                </span>
              </div>

              <div className="flex justify-between rounded-2xl border border-[#BBF7D0] bg-[#DCFCE7]/70 px-3.5 py-2.5 text-sm font-extrabold text-[#16A34A]">
                <span>Due Today</span>
                <span>{formatMoney(totals.dueToday, countryCode)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-5 min-h-[52px] w-full rounded-xl bg-[#2563EB] px-6 font-heading text-base font-bold text-white shadow-sm transition hover:bg-[#1D4ED8]"
            >
              Proceed to Checkout →
            </button>
          </aside>
        </div>
      )}

      {/* Saved for Later */}
      {cartState.savedForLater.length > 0 && (
        <section aria-label="Saved for Later" className="mt-10">
          <h2 className="mb-3 font-heading text-2xl font-extrabold text-[#0F172A]">
            Saved for Later ({cartState.savedForLater.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cartState.savedForLater.map((item) => (
              <div
                key={item.catalogId}
                className="i360-card flex items-center justify-between gap-3 rounded-2xl p-4"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDE9FE] text-xl">
                    {item.icon}
                  </span>
                  <div>
                    <div className="font-heading text-base font-extrabold text-[#0F172A]">
                      {item.title}
                    </div>
                    <div className="text-xs font-semibold text-[#64748B]">
                      {item.tier?.toUpperCase()} · {item.billingCycle} · {item.childSeats} seat
                      {item.childSeats > 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveToCart(item.catalogId)}
                    className="min-h-[40px] rounded-xl bg-[#2563EB] px-3 text-xs font-bold text-white hover:bg-[#1D4ED8]"
                  >
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSavedItem(item.catalogId)}
                    className="text-xs font-semibold text-[#64748B] hover:text-[#DC2626]"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4-Column Benefit Strip */}
      <section aria-label="Cart Guarantees" className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CART_BENEFITS.map((b) => (
          <div key={b.title} className="i360-card rounded-2xl p-5">
            <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl text-lg ${b.tint}`}>
              {b.icon}
            </div>
            <h3 className="font-heading text-base font-extrabold text-[#0F172A]">{b.title}</h3>
            <p className="mt-1 text-xs font-medium leading-relaxed text-[#64748B]">{b.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
