import React, { useState } from 'react';
import { ADDONS, GRADE_COURSES, MEMBERSHIP_TIERS } from '../data/catalog.js';
import { useCart } from '../context/CartContext.jsx';
import {
  COUNTRIES,
  MAX_CHILD_SEATS,
  formatMoney,
  priceLineItem,
} from '../utils/pricing.js';

export function PricingPage() {
  const { cartState, setCountryCode, addItem, isInCart, openDrawer } = useCart();
  const [selectedGradeId, setSelectedGradeId] = useState('grade-6');
  const [billingCycle, setBillingCycle] = useState('annual');
  const [billingMode, setBillingMode] = useState('auto_renew');
  const [childSeats, setChildSeats] = useState(1);
  const [includePlay, setIncludePlay] = useState(false);

  const countryCode = cartState.countryCode;
  const selectedCourse =
    GRADE_COURSES.find((c) => c.id === selectedGradeId) || GRADE_COURSES[7];

  const plusPrice = priceLineItem(
    {
      catalogId: selectedCourse.id,
      kind: 'course',
      tier: 'plus',
      billingCycle,
      billingMode,
      childSeats,
      includeIntelliaPlay: includePlay,
    },
    countryCode
  );

  const ultraPrice = priceLineItem(
    {
      catalogId: selectedCourse.id,
      kind: 'course',
      tier: 'ultra',
      billingCycle,
      billingMode,
      childSeats,
      includeIntelliaPlay: includePlay,
    },
    countryCode
  );

  const playStandalone = priceLineItem(
    {
      catalogId: ADDONS.intelliaPlay.id,
      kind: 'addon',
      billingCycle,
      billingMode,
      childSeats,
    },
    countryCode
  );

  const handleSelectTier = (tierId) => {
    addItem(
      {
        id: selectedCourse.id,
        catalogId: selectedCourse.id,
        kind: 'course',
        title: selectedCourse.title,
        gradeCode: selectedCourse.gradeCode,
        tier: tierId,
        billingCycle,
        billingMode,
        childSeats,
        includeIntelliaPlay: includePlay,
        icon: selectedCourse.icon,
      },
      { openDrawerOnAdd: true }
    );
  };

  const courseAlreadyAdded = isInCart(selectedCourse.id);
  const playAlreadyAdded = isInCart(ADDONS.intelliaPlay.id);

  return (
    <div className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 sm:px-6">
      {/* Header */}
      <div className="mb-8 text-center">
        <span className="inline-block rounded-full border border-emerald-400/40 bg-emerald-950/60 px-4 py-1 text-xs font-black text-emerald-300">
          ✨ 3-Day Free Trial on Auto-Renew Plans · Family Discounts up to 4 Kids
        </span>
        <h1 className="mt-3 font-display text-3xl font-black text-white sm:text-5xl">
          Simple, Transparent Family Pricing
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm font-semibold text-slate-300 sm:text-base">
          Choose your country, grade program, billing schedule, and number of children to preview exact localized pricing.
        </p>
      </div>

      {/* Interactive Pricing Controls Bar */}
      <div className="mb-8 grid grid-cols-1 gap-4 rounded-3xl border border-purple-400/35 bg-[#160b38]/95 p-5 shadow-xl lg:grid-cols-4">
        {/* Country */}
        <div>
          <label
            htmlFor="pricing-country"
            className="mb-1.5 block text-xs font-black uppercase tracking-wider text-amber-300"
          >
            Country & Currency
          </label>
          <select
            id="pricing-country"
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            className="min-h-[48px] w-full rounded-2xl border border-white/20 bg-[#0e0626] px-3 text-sm font-extrabold text-white"
          >
            {Object.values(COUNTRIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.name} ({c.currency})
              </option>
            ))}
          </select>
        </div>

        {/* Grade */}
        <div>
          <label
            htmlFor="pricing-grade"
            className="mb-1.5 block text-xs font-black uppercase tracking-wider text-amber-300"
          >
            Grade Program
          </label>
          <select
            id="pricing-grade"
            value={selectedGradeId}
            onChange={(e) => setSelectedGradeId(e.target.value)}
            className="min-h-[48px] w-full rounded-2xl border border-white/20 bg-[#0e0626] px-3 text-sm font-extrabold text-white"
          >
            {GRADE_COURSES.map((g) => (
              <option key={g.id} value={g.id}>
                {g.icon} {g.gradeCode} — {g.title}
              </option>
            ))}
          </select>
        </div>

        {/* Billing Cycle & Mode */}
        <div>
          <span className="mb-1.5 block text-xs font-black uppercase tracking-wider text-amber-300">
            Billing Cycle & Mode
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                setBillingCycle((c) => (c === 'annual' ? 'monthly' : 'annual'))
              }
              className="min-h-[48px] rounded-2xl border border-purple-400/40 bg-purple-900/40 px-3 text-xs font-black text-white"
            >
              {billingCycle === 'annual' ? 'Annual (-30%)' : 'Monthly'} ⇄
            </button>
            <button
              type="button"
              onClick={() =>
                setBillingMode((m) => (m === 'auto_renew' ? 'pay_once' : 'auto_renew'))
              }
              className={`min-h-[48px] rounded-2xl border px-3 text-xs font-black ${
                billingMode === 'auto_renew'
                  ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200'
                  : 'border-amber-400/50 bg-amber-950/40 text-amber-200'
              }`}
            >
              {billingMode === 'auto_renew' ? 'Auto-Renew' : 'Pay Once'} ⇄
            </button>
          </div>
        </div>

        {/* Family Child Seats */}
        <div>
          <span className="mb-1.5 block text-xs font-black uppercase tracking-wider text-amber-300">
            Children ({childSeats} {childSeats === 1 ? 'Seat' : 'Seats'})
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, MAX_CHILD_SEATS].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setChildSeats(n)}
                className={`min-h-[48px] rounded-2xl font-display text-sm font-black transition ${
                  childSeats === n
                    ? 'bg-amber-400 text-[#12072f]'
                    : 'border border-white/15 bg-[#0e0626] text-white'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bundle IntelliaPlay Bar */}
      <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-950/35 px-5 py-3.5 sm:flex-row sm:items-center">
        <div>
          <div className="font-display text-base font-black text-white">
            🎮 Bundle IntelliaPlay Gamified Arena with Plus or Ultra (25% Bundle Discount)
          </div>
          <p className="text-xs font-bold text-emerald-200/90">
            Add quest maps, timed challenges, streaks & leaderboards to your selected plan.
          </p>
        </div>
        <label className="flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full border border-emerald-300/40 bg-black/30 px-4 text-sm font-black text-white">
          <input
            type="checkbox"
            checked={includePlay}
            onChange={(e) => setIncludePlay(e.target.checked)}
            className="h-5 w-5 accent-emerald-400"
          />
          <span>{includePlay ? 'IntelliaPlay Included' : 'Include IntelliaPlay'}</span>
        </label>
      </div>

      {/* Tier Cards: Plus vs Ultra vs IntelliaPlay Standalone */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {[
          { tier: MEMBERSHIP_TIERS.plus, priced: plusPrice, highlight: true },
          { tier: MEMBERSHIP_TIERS.ultra, priced: ultraPrice, highlight: false },
        ].map(({ tier, priced, highlight }) => (
          <div
            key={tier.id}
            className={`flex flex-col justify-between rounded-3xl border-2 bg-[#160b38]/95 p-6 shadow-2xl ${
              highlight ? 'border-amber-400' : 'border-purple-400/40'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-3xl font-black text-white">{tier.name}</h2>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-black ${
                    highlight
                      ? 'bg-amber-400 text-[#12072f]'
                      : 'bg-purple-500/30 text-purple-200'
                  }`}
                >
                  {tier.badge}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-300">{tier.tagline}</p>

              <div className="mt-5 rounded-2xl border border-white/10 bg-black/30 p-4">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-4xl font-black text-amber-300">
                    {formatMoney(priced.netBeforePromo, countryCode)}
                  </span>
                  <span className="text-sm font-bold text-slate-300">
                    /{billingCycle === 'annual' ? 'year' : 'month'}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-2 text-xs font-extrabold">
                  <span className="text-purple-200">
                    For {childSeats} {childSeats === 1 ? 'child' : 'children'} ({selectedCourse.gradeCode})
                  </span>
                  {priced.familySavings > 0 && (
                    <span className="text-emerald-300">
                      · Family saved {formatMoney(priced.familySavings, countryCode)}
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs font-extrabold text-emerald-300">
                  {priced.trialEligible
                    ? '✓ 3-Day Free Trial (₹0 / $0 today)'
                    : 'Pay Once · Immediate activation'}
                </div>
              </div>

              <ul className="mt-5 space-y-2.5 text-sm font-bold text-slate-100">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="text-emerald-400">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4">
              <button
                type="button"
                onClick={() =>
                  courseAlreadyAdded ? openDrawer() : handleSelectTier(tier.id)
                }
                className={`min-h-[50px] w-full rounded-full px-5 font-display text-base font-black transition ${
                  highlight
                    ? 'bg-amber-400 text-[#12072f] shadow-lg hover:brightness-105'
                    : 'border-2 border-purple-300/60 bg-purple-700/45 text-white hover:bg-purple-600/65'
                }`}
              >
                {courseAlreadyAdded
                  ? `In Cart (${selectedCourse.gradeCode}) — Open Cart`
                  : `Choose ${tier.name} →`}
              </button>
            </div>
          </div>
        ))}

        {/* Standalone IntelliaPlay Add-on */}
        <div className="flex flex-col justify-between rounded-3xl border-2 border-emerald-400/50 bg-[#0d2229]/95 p-6 shadow-2xl">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-3xl font-black text-white">
                {ADDONS.intelliaPlay.name}
              </h2>
              <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-black text-emerald-300">
                Standalone Add-On
              </span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-200">
              {ADDONS.intelliaPlay.tagline}
            </p>

            <div className="mt-5 rounded-2xl border border-white/10 bg-black/30 p-4">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl font-black text-emerald-300">
                  {formatMoney(playStandalone.netBeforePromo, countryCode)}
                </span>
                <span className="text-sm font-bold text-slate-300">
                  /{billingCycle === 'annual' ? 'year' : 'month'}
                </span>
              </div>
              <div className="mt-1.5 text-xs font-extrabold text-emerald-200">
                For {childSeats} {childSeats === 1 ? 'child' : 'children'} · Or bundle above for 25% off
              </div>
            </div>

            <ul className="mt-5 space-y-2.5 text-sm font-bold text-slate-100">
              {ADDONS.intelliaPlay.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2">
                  <span className="text-emerald-400">🎮</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 pt-4">
            <button
              type="button"
              onClick={() =>
                playAlreadyAdded
                  ? openDrawer()
                  : addItem(
                      {
                        id: ADDONS.intelliaPlay.id,
                        catalogId: ADDONS.intelliaPlay.id,
                        kind: 'addon',
                        title: ADDONS.intelliaPlay.name,
                        billingCycle,
                        billingMode,
                        childSeats,
                        icon: ADDONS.intelliaPlay.icon,
                      },
                      { openDrawerOnAdd: true }
                    )
              }
              className="min-h-[50px] w-full rounded-full bg-emerald-400 px-5 font-display text-base font-black text-[#082015] shadow-lg transition hover:brightness-105"
            >
              {playAlreadyAdded ? 'IntelliaPlay Added ✓' : 'Add IntelliaPlay Standalone'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
