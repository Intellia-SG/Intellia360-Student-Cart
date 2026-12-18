import React from 'react';
import { useRouter } from '../context/RouterContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { ADDONS, GRADE_COURSES } from '../data/catalog.js';
import { formatMoney, priceLineItem } from '../utils/pricing.js';
import { BgSymbols } from '../components/TopNav.jsx';

export function HomePage() {
  const { navigate } = useRouter();
  const { cartState, addItem, isInCart } = useCart();
  const countryCode = cartState.countryCode;

  const grade6 = GRADE_COURSES.find((c) => c.id === 'grade-6');
  const plusAnnual = priceLineItem(
    {
      catalogId: 'grade-6',
      kind: 'course',
      tier: 'plus',
      billingCycle: 'annual',
      billingMode: 'auto_renew',
      childSeats: 1,
    },
    countryCode
  );
  const intelliaPlayMonthly = priceLineItem(
    {
      catalogId: ADDONS.intelliaPlay.id,
      kind: 'addon',
      billingCycle: 'monthly',
      billingMode: 'auto_renew',
      childSeats: 1,
    },
    countryCode
  );

  return (
    <div className="relative z-10 flex-1">
      <BgSymbols />

      <section className="relative z-20 mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        {/* Hero */}
        <div className="mx-auto max-w-4xl text-center fade-in-up">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border-2 border-amber-400/50 bg-[#1c0d38]/90 px-4 py-1.5 text-xs font-black text-amber-300 shadow-lg sm:text-sm">
            <span>✨ LKG to Grade 12 · 3-Day Free Trial Available</span>
          </div>

          <h1 className="font-display text-4xl font-black leading-tight tracking-tight text-white sm:text-6xl">
            Master Math Through{' '}
            <span className="block text-amber-400 drop-shadow-[0_0_24px_rgba(250,204,21,0.45)]">
              Stories, Labs & Play
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base font-bold text-slate-200 sm:text-lg">
            Intellia360 blends animated visual lessons, interactive simulation labs, AI Tutor guidance, and IntelliaPlay quests—plus family savings for up to 4 children.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/courses')}
              className="btn-gold min-h-[52px] px-7 py-3 text-base sm:text-lg"
            >
              Explore LKG–12 Courses →
            </button>
            <button
              type="button"
              onClick={() => navigate('/lesson')}
              className="btn-secondary min-h-[52px] px-6 py-3 text-base sm:text-lg"
            >
              🎡 Play Grade 6 Live Lesson
            </button>
          </div>
        </div>

        {/* Highlight Cards */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Card 1: Featured Grade 6 */}
          <div className="glass-card justify-between border-amber-400/40 p-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-black text-amber-300">
                  Live Interactive Demo
                </span>
                <span className="text-3xl">{grade6.icon}</span>
              </div>
              <h2 className="font-display text-2xl font-black text-white">
                {grade6.gradeCode}: Circumference Quest
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-200">
                {grade6.summary}
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2 border-t border-white/10 pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-bold text-slate-300">Plus Annual from</span>
                <span className="font-display text-xl font-black text-amber-300">
                  {formatMoney(plusAnnual.netBeforePromo, countryCode)}/yr
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/lesson')}
                  className="min-h-[48px] rounded-full border border-white/25 bg-white/10 px-3 font-display text-xs font-black text-white hover:bg-white/20"
                >
                  Start Learning
                </button>
                <button
                  type="button"
                  onClick={() =>
                    addItem(
                      {
                        catalogId: grade6.id,
                        kind: 'course',
                        title: grade6.title,
                        gradeCode: grade6.gradeCode,
                        tier: 'plus',
                        billingCycle: 'annual',
                        billingMode: 'auto_renew',
                        childSeats: 1,
                        icon: grade6.icon,
                      },
                      { openDrawerOnAdd: true }
                    )
                  }
                  className="min-h-[48px] rounded-full bg-amber-400 px-3 font-display text-xs font-black text-[#12072f] hover:brightness-105"
                >
                  {isInCart(grade6.id) ? 'Added ✓' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Memberships & Family Discount */}
          <div className="glass-card justify-between border-purple-400/40 p-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-purple-500/30 px-3 py-1 text-xs font-black text-purple-200">
                  Family Savings
                </span>
                <span className="text-3xl">👨‍👩‍👧‍👦</span>
              </div>
              <h2 className="font-display text-2xl font-black text-white">
                Plus & Ultra Family Plans
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-200">
                Link up to 4 children to one parent account and save 20% on Child 2, 30% on Child 3, and 40% on Child 4—with a 3-day free trial.
              </p>
            </div>

            <div className="mt-5 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => navigate('/pricing')}
                className="min-h-[48px] w-full rounded-full border-2 border-purple-300/50 bg-purple-700/40 px-4 font-display text-sm font-black text-white transition hover:bg-purple-600/60"
              >
                Compare Plus vs Ultra →
              </button>
            </div>
          </div>

          {/* Card 3: IntelliaPlay Add-on */}
          <div className="glass-card justify-between border-emerald-400/40 p-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-black text-emerald-300">
                  Optional Add-On
                </span>
                <span className="text-3xl">{ADDONS.intelliaPlay.icon}</span>
              </div>
              <h2 className="font-display text-2xl font-black text-white">
                {ADDONS.intelliaPlay.name}
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-200">
                {ADDONS.intelliaPlay.description}
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2 border-t border-white/10 pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-bold text-slate-300">Standalone from</span>
                <span className="font-display text-xl font-black text-emerald-300">
                  {formatMoney(intelliaPlayMonthly.netBeforePromo, countryCode)}/mo
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  addItem(
                    {
                      catalogId: ADDONS.intelliaPlay.id,
                      kind: 'addon',
                      title: ADDONS.intelliaPlay.name,
                      billingCycle: 'monthly',
                      billingMode: 'auto_renew',
                      childSeats: 1,
                      icon: ADDONS.intelliaPlay.icon,
                    },
                    { openDrawerOnAdd: true }
                  )
                }
                className="min-h-[48px] w-full rounded-full bg-emerald-400 px-4 font-display text-sm font-black text-[#082015] transition hover:brightness-105"
              >
                {isInCart(ADDONS.intelliaPlay.id) ? 'Added IntelliaPlay ✓' : 'Add IntelliaPlay'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
