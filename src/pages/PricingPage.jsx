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
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-8 sm:px-6">
      {/* Header */}
      <div className="mb-8 text-center">
        <span className="inline-block rounded-full bg-[#DCFCE7] px-4 py-1 text-xs font-bold text-[#16A34A]">
          ✨ 3-Day Free Trial on Auto-Renew Plans · Family Discounts up to 4 Kids
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-[#0F172A] sm:text-5xl">
          Simple, Transparent <span className="text-[#6366F1]">Family Pricing</span>
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm font-medium text-[#64748B] sm:text-base">
          Choose your country, grade program, billing schedule, and number of children to preview exact localized pricing.
        </p>
      </div>

      {/* Interactive Pricing Controls Bar */}
      <div className="i360-card mb-6 grid grid-cols-1 gap-4 rounded-3xl p-5 lg:grid-cols-4">
        {/* Country */}
        <div>
          <label htmlFor="pricing-country" className="i360-eyebrow mb-1.5 block">
            Country & Currency
          </label>
          <select
            id="pricing-country"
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

        {/* Grade */}
        <div>
          <label htmlFor="pricing-grade" className="i360-eyebrow mb-1.5 block">
            Grade Program
          </label>
          <select
            id="pricing-grade"
            value={selectedGradeId}
            onChange={(e) => setSelectedGradeId(e.target.value)}
            className="min-h-[48px] w-full rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 text-sm font-bold text-[#0F172A] shadow-sm outline-none focus:border-[#2563EB]"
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
          <span className="i360-eyebrow mb-1.5 block">Billing Cycle & Mode</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                setBillingCycle((c) => (c === 'annual' ? 'monthly' : 'annual'))
              }
              className="i360-pill-active min-h-[48px] rounded-full px-3 text-xs font-bold shadow-sm"
            >
              {billingCycle === 'annual' ? 'Annual (-30%)' : 'Monthly'} ⇄
            </button>
            <button
              type="button"
              onClick={() =>
                setBillingMode((m) => (m === 'auto_renew' ? 'pay_once' : 'auto_renew'))
              }
              className={`min-h-[48px] rounded-full px-3 text-xs font-bold transition ${
                billingMode === 'auto_renew'
                  ? 'border border-[#BBF7D0] bg-[#DCFCE7] text-[#16A34A]'
                  : 'bg-[#0F172A] text-white'
              }`}
            >
              {billingMode === 'auto_renew' ? 'Auto-Renew' : 'Pay Once'} ⇄
            </button>
          </div>
        </div>

        {/* Family Child Seats */}
        <div>
          <span className="i360-eyebrow mb-1.5 block">
            Children ({childSeats} {childSeats === 1 ? 'Seat' : 'Seats'})
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, MAX_CHILD_SEATS].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setChildSeats(n)}
                className={`min-h-[48px] rounded-full font-heading text-sm font-bold transition ${
                  childSeats === n
                    ? 'i360-pill-active shadow-sm'
                    : 'border border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bundle IntelliaPlay Bar */}
      <div className="i360-card mb-8 flex flex-col items-start justify-between gap-3 rounded-2xl border-[#BBF7D0] bg-[#DCFCE7]/35 px-5 py-3.5 sm:flex-row sm:items-center">
        <div>
          <div className="font-heading text-base font-extrabold text-[#0F172A]">
            🎮 Bundle IntelliaPlay Gamified Arena with Plus or Ultra (25% Bundle Discount)
          </div>
          <p className="text-xs font-medium text-[#334155]">
            Add quest maps, timed challenges, streaks & leaderboards to your selected plan.
          </p>
        </div>
        <label className="flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-4 text-sm font-bold text-[#0F172A] shadow-sm">
          <input
            type="checkbox"
            checked={includePlay}
            onChange={(e) => setIncludePlay(e.target.checked)}
            className="h-5 w-5 accent-[#2563EB]"
          />
          <span>{includePlay ? 'IntelliaPlay Included' : 'Include IntelliaPlay'}</span>
        </label>
      </div>

      {/* Tier Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {[
          { tier: MEMBERSHIP_TIERS.plus, priced: plusPrice, highlight: true },
          { tier: MEMBERSHIP_TIERS.ultra, priced: ultraPrice, highlight: false },
        ].map(({ tier, priced, highlight }) => (
          <div
            key={tier.id}
            className={`i360-card flex flex-col justify-between rounded-3xl p-6 ${
              highlight ? 'border-2 border-[#2563EB]' : ''
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-3xl font-extrabold text-[#0F172A]">
                  {tier.name}
                </h2>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    highlight
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#EDE9FE] text-[#6366F1]'
                  }`}
                >
                  {tier.badge}
                </span>
              </div>
              <p className="mt-2 text-sm font-medium text-[#64748B]">{tier.tagline}</p>

              <div className="mt-5 rounded-2xl border border-[#F1F5F9] bg-[#F8FAFC] p-4">
                <div className="flex items-baseline gap-2">
                  <span className="font-heading text-4xl font-extrabold text-[#0F172A]">
                    {formatMoney(priced.netBeforePromo, countryCode)}
                  </span>
                  <span className="text-sm font-semibold text-[#64748B]">
                    /{billingCycle === 'annual' ? 'year' : 'month'}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-2 text-xs font-bold">
                  <span className="text-[#64748B]">
                    For {childSeats} {childSeats === 1 ? 'child' : 'children'} (
                    {selectedCourse.gradeCode})
                  </span>
                  {priced.familySavings > 0 && (
                    <span className="text-[#16A34A]">
                      · Family saved {formatMoney(priced.familySavings, countryCode)}
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs font-bold text-[#16A34A]">
                  {priced.trialEligible
                    ? `✓ 3-Day Free Trial (${formatMoney(0, countryCode)} today)`
                    : 'Pay Once · Immediate activation'}
                </div>
              </div>

              <ul className="mt-5 space-y-2.5 text-sm font-semibold text-[#334155]">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="text-[#16A34A]">✓</span>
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
                className={`min-h-[50px] w-full rounded-xl px-5 font-heading text-base font-bold transition ${
                  highlight
                    ? 'bg-[#2563EB] text-white shadow-sm hover:bg-[#1D4ED8]'
                    : 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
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
        <div className="i360-card flex flex-col justify-between rounded-3xl p-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-3xl font-extrabold text-[#0F172A]">
                {ADDONS.intelliaPlay.name}
              </h2>
              <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#16A34A]">
                Standalone Add-On
              </span>
            </div>
            <p className="mt-2 text-sm font-medium text-[#64748B]">
              {ADDONS.intelliaPlay.tagline}
            </p>

            <div className="mt-5 rounded-2xl border border-[#F1F5F9] bg-[#F8FAFC] p-4">
              <div className="flex items-baseline gap-2">
                <span className="font-heading text-4xl font-extrabold text-[#16A34A]">
                  {formatMoney(playStandalone.netBeforePromo, countryCode)}
                </span>
                <span className="text-sm font-semibold text-[#64748B]">
                  /{billingCycle === 'annual' ? 'year' : 'month'}
                </span>
              </div>
              <div className="mt-1.5 text-xs font-bold text-[#64748B]">
                For {childSeats} {childSeats === 1 ? 'child' : 'children'} · Or bundle above for 25% off
              </div>
            </div>

            <ul className="mt-5 space-y-2.5 text-sm font-semibold text-[#334155]">
              {ADDONS.intelliaPlay.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2">
                  <span>🎮</span>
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
              className="min-h-[50px] w-full rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-5 font-heading text-base font-bold text-[#0F172A] shadow-sm transition hover:bg-[#F8FAFC]"
            >
              {playAlreadyAdded ? 'IntelliaPlay Added ✓' : 'Add IntelliaPlay Standalone'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
