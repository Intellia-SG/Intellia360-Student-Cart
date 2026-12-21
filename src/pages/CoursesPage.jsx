import React, { useMemo, useState } from 'react';
import {
  ADDONS,
  COURSE_BUNDLES,
  GRADE_COURSES,
  GRADE_STAGES,
} from '../data/catalog.js';
import { useCart } from '../context/CartContext.jsx';
import { useRouter } from '../context/RouterContext.jsx';
import { formatMoney, priceLineItem } from '../utils/pricing.js';
import { PlanConfiguratorModal } from '../components/PlanConfiguratorModal.jsx';

const COURSE_PASTELS = [
  'bg-gradient-to-br from-[#E0F2FE] to-[#EDE9FE]',
  'bg-gradient-to-br from-[#DCFCE7] to-[#E0F2FE]',
  'bg-gradient-to-br from-[#FCE7F3] to-[#EDE9FE]',
  'bg-gradient-to-br from-[#EDE9FE] to-[#E0F2FE]',
];

export function CoursesPage() {
  const { cartState, addItem, isInCart, openDrawer } = useCart();
  const { navigate } = useRouter();

  const [stageFilter, setStageFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTier, setPreviewTier] = useState('plus');
  const [previewCycle, setPreviewCycle] = useState('annual');
  const [configTarget, setConfigTarget] = useState(null);
  const [exploreCourse, setExploreCourse] = useState(null);

  const countryCode = cartState.countryCode;

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GRADE_COURSES.filter((c) => {
      const stageMatch = stageFilter === 'all' || c.stage === stageFilter;
      const queryMatch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.gradeCode.toLowerCase().includes(q) ||
        c.topics.some((t) => t.toLowerCase().includes(q));
      return stageMatch && queryMatch;
    });
  }, [stageFilter, searchQuery]);

  const showBundles = stageFilter === 'all' || stageFilter === 'bundles';

  const quickAdd = (entry) => {
    const isAddon = entry.kind === 'addon' || entry.id === 'intellia-play';
    addItem(
      {
        id: entry.id,
        catalogId: entry.id,
        kind: isAddon ? 'addon' : entry.kind === 'bundle' ? 'bundle' : 'course',
        title: entry.title || entry.name,
        gradeCode: entry.gradeCode || '',
        tier: previewTier,
        billingCycle: previewCycle,
        billingMode: 'auto_renew',
        childSeats: 1,
        includeIntelliaPlay: false,
        icon: entry.icon || '📘',
      },
      { openDrawerOnAdd: true }
    );
  };

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 sm:px-6">
      {/* Header Banner */}
      <div className="i360-card mb-6 flex flex-col gap-4 rounded-3xl p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="i360-eyebrow">LKG – Grade 12 Curriculum</span>
          <h1 className="mt-1 font-heading text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
            Courses, <span className="text-[#6366F1]">Stage Bundles & IntelliaPlay</span>
          </h1>
          <p className="mt-1.5 text-sm font-medium text-[#64748B]">
            Pick any grade program or multi-grade pack. Every Auto-Renew plan starts with a 3-day free trial.
          </p>
        </div>

        {/* Tier & Cycle preview controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
            {['plus', 'ultra'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPreviewTier(t)}
                className={`min-h-[42px] rounded-full px-4 text-xs font-bold capitalize transition ${
                  previewTier === t
                    ? 'i360-pill-active shadow-sm'
                    : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
            {['monthly', 'annual'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setPreviewCycle(c)}
                className={`min-h-[42px] rounded-full px-4 text-xs font-bold capitalize transition ${
                  previewCycle === c
                    ? 'bg-[#0F172A] text-white shadow-sm'
                    : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                {c} {c === 'annual' ? '(-30%)' : ''}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {GRADE_STAGES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStageFilter(st.id)}
              className={`min-h-[44px] rounded-full px-4 text-xs font-bold transition ${
                stageFilter === st.id
                  ? 'i360-pill-active shadow-sm'
                  : 'border border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:bg-[#F1F5F9]'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search grade or topic (e.g. Grade 6, Pi, Calculus)..."
          aria-label="Search courses by grade or topic"
          className="min-h-[48px] w-full rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#0F172A] placeholder-[#94A3B8] shadow-sm outline-none focus:border-[#2563EB] md:w-80"
        />
      </div>

      {/* Grade Courses Grid */}
      {stageFilter !== 'bundles' && (
        <section aria-label="Grade Programs">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course, idx) => {
              const priced = priceLineItem(
                {
                  catalogId: course.id,
                  kind: 'course',
                  tier: previewTier,
                  billingCycle: previewCycle,
                  billingMode: 'auto_renew',
                  childSeats: 1,
                },
                countryCode
              );
              const added = isInCart(course.id);

              return (
                <article
                  key={course.id}
                  className={`i360-card flex flex-col justify-between rounded-3xl p-5 transition hover:-translate-y-0.5 ${
                    course.hasPlayableDemo ? 'ring-2 ring-[#2563EB]/30' : ''
                  }`}
                >
                  <div>
                    {/* Pastel Header Tile */}
                    <div
                      className={`relative mb-4 flex h-32 items-center justify-center rounded-2xl ${
                        COURSE_PASTELS[idx % COURSE_PASTELS.length]
                      }`}
                    >
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-3xl shadow-sm">
                        {course.icon}
                      </span>
                      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#0F172A] shadow-sm">
                        {course.gradeCode} · {course.ageRange}
                      </span>
                      {course.featuredTag && (
                        <span className="absolute top-2.5 right-2.5 rounded-full bg-[#2563EB] px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
                          {course.featuredTag}
                        </span>
                      )}
                    </div>

                    <h2 className="font-heading text-lg font-extrabold text-[#0F172A] leading-snug">
                      {course.title}
                    </h2>

                    <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#64748B] sm:text-sm">
                      {course.summary}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {course.topics.map((topic) => (
                        <span
                          key={topic}
                          className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#334155]"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 border-t border-[#F1F5F9] pt-4">
                    <div className="mb-3 flex items-baseline justify-between">
                      <div>
                        <span className="text-xs font-bold uppercase text-[#64748B]">
                          {previewTier} · {previewCycle}
                        </span>
                        <div className="text-[11px] font-bold text-[#16A34A]">
                          3-Day Free Trial · {course.modulesCount} modules
                        </div>
                      </div>
                      <div className="font-heading text-xl font-extrabold text-[#0F172A]">
                        {formatMoney(priced.netBeforePromo, countryCode)}
                        <span className="text-xs font-semibold text-[#64748B]">
                          /{previewCycle === 'annual' ? 'yr' : 'mo'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => (added ? openDrawer() : quickAdd(course))}
                        className={`min-h-[48px] rounded-xl px-3 font-heading text-xs font-bold transition sm:text-sm ${
                          added
                            ? 'border border-[#BBF7D0] bg-[#DCFCE7] text-[#16A34A]'
                            : 'bg-[#2563EB] text-white shadow-sm hover:bg-[#1D4ED8]'
                        }`}
                      >
                        {added ? 'Added ✓' : 'Add to Cart'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfigTarget(course)}
                        className="min-h-[48px] rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 font-heading text-xs font-bold text-[#0F172A] transition hover:bg-[#F8FAFC] sm:text-sm"
                      >
                        Configure Plan
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        course.hasPlayableDemo ? navigate('/lesson') : setExploreCourse(course)
                      }
                      className="mt-2 min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-bold text-[#2563EB] transition hover:bg-[#EFF6FF]"
                    >
                      {course.hasPlayableDemo
                        ? '🎡 Start Learning: Circumference Quest →'
                        : '🔍 Explore Syllabus & Sample'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredCourses.length === 0 && (
            <div className="i360-card rounded-3xl p-8 text-center">
              <p className="font-heading text-xl font-extrabold text-[#0F172A]">
                No grades matched &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStageFilter('all');
                }}
                className="mt-3 min-h-[48px] rounded-xl bg-[#2563EB] px-6 font-heading text-sm font-bold text-white"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>
      )}

      {/* Bundles & IntelliaPlay Section */}
      {showBundles && (
        <section aria-label="Bundles and Add-Ons" className="mt-12">
          <div className="mb-5">
            <p className="i360-eyebrow">Save More Together</p>
            <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#0F172A]">
              Multi-Grade Bundles & <span className="text-[#7C3AED]">IntelliaPlay Add-On</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {COURSE_BUNDLES.map((bundle, idx) => {
              const priced = priceLineItem(
                {
                  catalogId: bundle.id,
                  kind: 'bundle',
                  tier: previewTier,
                  billingCycle: previewCycle,
                  billingMode: 'auto_renew',
                  childSeats: 1,
                },
                countryCode
              );
              const added = isInCart(bundle.id);

              return (
                <article
                  key={bundle.id}
                  className="i360-card flex flex-col justify-between rounded-3xl p-5"
                >
                  <div>
                    <div
                      className={`relative mb-3 flex h-28 items-center justify-center rounded-2xl ${
                        COURSE_PASTELS[(idx + 1) % COURSE_PASTELS.length]
                      }`}
                    >
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-2xl shadow-sm">
                        {bundle.icon}
                      </span>
                      <span className="absolute bottom-2 left-2 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#6366F1] shadow-sm">
                        Stage Pack
                      </span>
                    </div>
                    <h3 className="font-heading text-lg font-extrabold text-[#0F172A]">
                      {bundle.title}
                    </h3>
                    <p className="mt-1 text-xs font-bold text-[#2563EB]">{bundle.gradeLabel}</p>
                    <p className="mt-1.5 text-xs font-medium text-[#64748B]">{bundle.summary}</p>
                  </div>

                  <div className="mt-4 border-t border-[#F1F5F9] pt-3">
                    <div className="mb-2.5 flex items-baseline justify-between">
                      <span className="text-xs font-bold uppercase text-[#64748B]">
                        {previewTier}
                      </span>
                      <span className="font-heading text-lg font-extrabold text-[#0F172A]">
                        {formatMoney(priced.netBeforePromo, countryCode)}/
                        {previewCycle === 'annual' ? 'yr' : 'mo'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => (added ? openDrawer() : quickAdd(bundle))}
                        className={`min-h-[48px] rounded-xl px-3 font-heading text-xs font-bold ${
                          added
                            ? 'border border-[#BBF7D0] bg-[#DCFCE7] text-[#16A34A]'
                            : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                        }`}
                      >
                        {added ? 'Added ✓' : 'Add to Cart'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfigTarget(bundle)}
                        className="min-h-[48px] rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 font-heading text-xs font-bold text-[#0F172A] hover:bg-[#F8FAFC]"
                      >
                        Configure
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Standalone IntelliaPlay Card */}
            {(() => {
              const addon = ADDONS.intelliaPlay;
              const priced = priceLineItem(
                {
                  catalogId: addon.id,
                  kind: 'addon',
                  billingCycle: previewCycle,
                  billingMode: 'auto_renew',
                  childSeats: 1,
                },
                countryCode
              );
              const added = isInCart(addon.id);

              return (
                <article className="i360-card flex flex-col justify-between rounded-3xl border-[#BBF7D0] p-5">
                  <div>
                    <div className="relative mb-3 flex h-28 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DCFCE7] to-[#E0F2FE]">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-2xl shadow-sm">
                        {addon.icon}
                      </span>
                      <span className="absolute bottom-2 left-2 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#16A34A] shadow-sm">
                        {addon.badge}
                      </span>
                    </div>
                    <h3 className="font-heading text-lg font-extrabold text-[#0F172A]">
                      {addon.name}
                    </h3>
                    <p className="mt-1.5 text-xs font-medium text-[#64748B]">{addon.tagline}</p>
                  </div>

                  <div className="mt-4 border-t border-[#F1F5F9] pt-3">
                    <div className="mb-2.5 flex items-baseline justify-between">
                      <span className="text-xs font-bold text-[#64748B]">Standalone</span>
                      <span className="font-heading text-lg font-extrabold text-[#16A34A]">
                        {formatMoney(priced.netBeforePromo, countryCode)}/
                        {previewCycle === 'annual' ? 'yr' : 'mo'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => (added ? openDrawer() : quickAdd(addon))}
                        className={`min-h-[48px] rounded-xl px-3 font-heading text-xs font-bold ${
                          added
                            ? 'border border-[#BBF7D0] bg-[#DCFCE7] text-[#16A34A]'
                            : 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                        }`}
                      >
                        {added ? 'Added ✓' : 'Add to Cart'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfigTarget(addon)}
                        className="min-h-[48px] rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 font-heading text-xs font-bold text-[#0F172A] hover:bg-[#F8FAFC]"
                      >
                        Configure
                      </button>
                    </div>
                  </div>
                </article>
              );
            })()}
          </div>
        </section>
      )}

      {/* Plan Configurator Modal */}
      <PlanConfiguratorModal target={configTarget} onClose={() => setConfigTarget(null)} />

      {/* Explore Syllabus Modal */}
      {exploreCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExploreCourse(null);
          }}
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 text-[#0F172A] shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-2xl">
                  {exploreCourse.icon}
                </span>
                <div>
                  <div className="i360-eyebrow">
                    {exploreCourse.gradeCode} · {exploreCourse.ageRange}
                  </div>
                  <h3 className="font-heading text-2xl font-extrabold text-[#0F172A]">
                    {exploreCourse.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close syllabus modal"
                onClick={() => setExploreCourse(null)}
                className="tap-target rounded-full border border-[#E2E8F0] bg-[#F8FAFC] font-bold text-[#0F172A]"
              >
                ✕
              </button>
            </div>

            <p className="mt-3 text-sm font-medium text-[#64748B]">{exploreCourse.summary}</p>

            <div className="mt-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                Included Core Units ({exploreCourse.modulesCount} Modules)
              </div>
              <ul className="space-y-1.5 text-sm font-semibold text-[#0F172A]">
                {exploreCourse.topics.map((t) => (
                  <li key={t}>✓ {t}</li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const target = exploreCourse;
                  setExploreCourse(null);
                  quickAdd(target);
                }}
                className="min-h-[48px] flex-1 rounded-xl bg-[#2563EB] px-5 font-heading text-sm font-bold text-white hover:bg-[#1D4ED8]"
              >
                Add {exploreCourse.gradeCode} to Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  setExploreCourse(null);
                  navigate('/lesson');
                }}
                className="min-h-[48px] rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 font-heading text-xs font-bold text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Try Live Grade 6 Lab 🎡
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
