import React from 'react';
import { useRouter } from '../context/RouterContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { ADDONS, GRADE_COURSES } from '../data/catalog.js';
import { formatMoney, priceLineItem } from '../utils/pricing.js';

const BENEFITS = [
  {
    icon: '🔒',
    tint: 'bg-[#E0F2FE]',
    title: 'Safe & Secure',
    desc: 'Encrypted Razorpay checkout with verified parent-controlled billing.',
  },
  {
    icon: '✨',
    tint: 'bg-[#DCFCE7]',
    title: '3-Day Free Trial',
    desc: 'Try lessons, simulations & AI Tutor free before your first charge.',
  },
  {
    icon: '👨‍👩‍👧‍👦',
    tint: 'bg-[#EDE9FE]',
    title: 'Family Savings',
    desc: 'Save 20% to 40% per additional child across up to 4 linked seats.',
  },
  {
    icon: '🤖',
    tint: 'bg-[#FCE7F3]',
    title: 'AI Math Tutor',
    desc: 'Step-by-step interactive hints up to 200 questions/day on Ultra.',
  },
];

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
    <div className="flex-1 bg-[#F8FAFC]">
      {/* Dark Midnight Navy Hero */}
      <section className="i360-hero-dark px-4 py-12 text-white sm:px-6 sm:py-16">
        <div className="mx-auto max-w-5xl text-center fade-in-up">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-[#FBBF24] backdrop-blur-sm">
            <span>✨ LKG TO GRADE 12 · 3-DAY FREE TRIAL AVAILABLE</span>
          </div>

          <h1 className="font-heading text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-6xl">
            Master Math Through{' '}
            <span className="bg-gradient-to-r from-[#60A5FA] via-[#A78BFA] to-[#FBBF24] bg-clip-text text-transparent">
              Stories, Labs & Play
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base font-medium leading-relaxed text-slate-300 sm:text-lg">
            Intellia360 blends animated visual lessons, interactive simulation labs, AI Tutor guidance, and IntelliaPlay quests—plus family savings for up to 4 children.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/courses')}
              className="min-h-[52px] rounded-full bg-[#FBBF24] px-7 py-3 font-heading text-base font-extrabold text-[#0F172A] shadow-lg transition hover:bg-[#F59E0B]"
            >
              Explore LKG–12 Courses →
            </button>
            <button
              type="button"
              onClick={() => navigate('/lesson')}
              className="min-h-[52px] rounded-full border border-white/25 bg-white/10 px-6 py-3 font-heading text-base font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              🎡 Play Grade 6 Live Lesson
            </button>
          </div>
        </div>
      </section>

      {/* Main Light Content */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        {/* 4-Column Benefit Strip */}
        <div className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <div
              key={b.title}
              className="i360-card rounded-2xl p-5 transition hover:-translate-y-0.5"
            >
              <div
                className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl text-xl ${b.tint}`}
              >
                {b.icon}
              </div>
              <h2 className="font-heading text-base font-extrabold text-[#0F172A]">
                {b.title}
              </h2>
              <p className="mt-1 text-sm font-medium leading-relaxed text-[#64748B]">
                {b.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Two-Tone Section Heading */}
        <div className="mb-6">
          <p className="i360-eyebrow">Curriculum & Memberships</p>
          <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Featured <span className="text-[#6366F1]">Programs & Plans</span>
          </h2>
        </div>

        {/* Highlight Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Card 1: Featured Grade 6 */}
          <div className="i360-card flex flex-col justify-between overflow-hidden rounded-3xl p-5">
            <div>
              <div className="relative mb-4 flex h-36 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E0F2FE] via-[#EDE9FE] to-[#FCE7F3]">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-md">
                  {grade6.icon}
                </span>
                <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#2563EB] shadow-sm">
                  Live Interactive Demo
                </span>
              </div>

              <h3 className="font-heading text-xl font-extrabold text-[#0F172A]">
                {grade6.gradeCode}: Circumference Quest
              </h3>
              <p className="mt-2 text-sm font-medium text-[#64748B]">
                {grade6.summary}
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 border-t border-[#F1F5F9] pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-[#64748B]">Plus Annual from</span>
                <span className="font-heading text-xl font-extrabold text-[#0F172A]">
                  {formatMoney(plusAnnual.netBeforePromo, countryCode)}
                  <span className="text-xs font-semibold text-[#64748B]">/yr</span>
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/lesson')}
                  className="min-h-[48px] rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 font-heading text-xs font-bold text-[#0F172A] transition hover:bg-[#F8FAFC]"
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
                  className={`min-h-[48px] rounded-xl px-3 font-heading text-xs font-bold transition ${
                    isInCart(grade6.id)
                      ? 'border border-[#BBF7D0] bg-[#DCFCE7] text-[#16A34A]'
                      : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                  }`}
                >
                  {isInCart(grade6.id) ? 'Added ✓' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Memberships & Family Discount */}
          <div className="i360-card flex flex-col justify-between overflow-hidden rounded-3xl p-5">
            <div>
              <div className="relative mb-4 flex h-36 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EDE9FE] to-[#E0F2FE]">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-md">
                  👨‍👩‍👧‍👦
                </span>
                <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#6366F1] shadow-sm">
                  Family Savings
                </span>
              </div>

              <h3 className="font-heading text-xl font-extrabold text-[#0F172A]">
                Plus & Ultra Family Plans
              </h3>
              <p className="mt-2 text-sm font-medium text-[#64748B]">
                Link up to 4 children to one parent account and save 20% on Child 2, 30% on Child 3, and 40% on Child 4—with a 3-day free trial.
              </p>
            </div>

            <div className="mt-5 border-t border-[#F1F5F9] pt-4">
              <button
                type="button"
                onClick={() => navigate('/pricing')}
                className="min-h-[48px] w-full rounded-xl bg-[#0F172A] px-4 font-heading text-sm font-bold text-white transition hover:bg-[#1E293B]"
              >
                Compare Plus vs Ultra →
              </button>
            </div>
          </div>

          {/* Card 3: IntelliaPlay Add-on */}
          <div className="i360-card flex flex-col justify-between overflow-hidden rounded-3xl p-5">
            <div>
              <div className="relative mb-4 flex h-36 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DCFCE7] to-[#E0F2FE]">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-md">
                  {ADDONS.intelliaPlay.icon}
                </span>
                <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#16A34A] shadow-sm">
                  Optional Add-On
                </span>
              </div>

              <h3 className="font-heading text-xl font-extrabold text-[#0F172A]">
                {ADDONS.intelliaPlay.name}
              </h3>
              <p className="mt-2 text-sm font-medium text-[#64748B]">
                {ADDONS.intelliaPlay.description}
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 border-t border-[#F1F5F9] pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-[#64748B]">Standalone from</span>
                <span className="font-heading text-xl font-extrabold text-[#0F172A]">
                  {formatMoney(intelliaPlayMonthly.netBeforePromo, countryCode)}
                  <span className="text-xs font-semibold text-[#64748B]">/mo</span>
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
                className={`min-h-[48px] w-full rounded-xl px-4 font-heading text-sm font-bold transition ${
                  isInCart(ADDONS.intelliaPlay.id)
                    ? 'border border-[#BBF7D0] bg-[#DCFCE7] text-[#16A34A]'
                    : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                }`}
              >
                {isInCart(ADDONS.intelliaPlay.id)
                  ? 'Added IntelliaPlay ✓'
                  : 'Add IntelliaPlay'}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Blue-to-Purple Gradient CTA Banner */}
        <div className="i360-cta-gradient mt-12 flex flex-col items-start justify-between gap-5 rounded-3xl p-6 text-white shadow-lg sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-100">
              Ready to personalize your child&apos;s plan?
            </p>
            <h2 className="mt-1 font-heading text-2xl font-extrabold sm:text-3xl">
              Start Your 3-Day Free Trial Across LKG–Grade 12
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/courses')}
            className="min-h-[48px] shrink-0 rounded-xl bg-[#FBBF24] px-6 font-heading text-sm font-extrabold text-[#0F172A] shadow-md transition hover:bg-[#F59E0B]"
          >
            Explore Courses →
          </button>
        </div>
      </section>
    </div>
  );
}
