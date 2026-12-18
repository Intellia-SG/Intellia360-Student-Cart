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

  const showBundles =
    stageFilter === 'all' || stageFilter === 'bundles';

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
    <div className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 sm:px-6">
      {/* Header Banner */}
      <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-purple-400/35 bg-[#160b38]/90 p-5 shadow-xl backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-block rounded-full bg-amber-400/20 px-3 py-1 text-xs font-black text-amber-300">
            LKG – Grade 12 Curriculum
          </span>
          <h1 className="mt-2 font-display text-3xl font-black text-white sm:text-4xl">
            Courses, Stage Bundles & IntelliaPlay
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-300">
            Pick any grade program or multi-grade pack. Every Auto-Renew plan starts with a 3-day free trial.
          </p>
        </div>

        {/* Tier & Cycle preview controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-2xl border border-white/15 bg-black/30 p-1">
            {['plus', 'ultra'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPreviewTier(t)}
                className={`min-h-[42px] rounded-xl px-4 text-xs font-black capitalize transition ${
                  previewTier === t
                    ? 'bg-amber-400 text-[#12072f]'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex rounded-2xl border border-white/15 bg-black/30 p-1">
            {['monthly', 'annual'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setPreviewCycle(c)}
                className={`min-h-[42px] rounded-xl px-4 text-xs font-black capitalize transition ${
                  previewCycle === c
                    ? 'bg-purple-500 text-white'
                    : 'text-slate-200 hover:text-white'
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
              className={`min-h-[44px] rounded-full px-4 text-xs font-black transition ${
                stageFilter === st.id
                  ? 'bg-amber-400 text-[#12072f] shadow-md'
                  : 'border border-white/15 bg-[#1a0d3f] text-slate-200 hover:border-purple-300/50'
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
          className="min-h-[48px] w-full rounded-2xl border border-white/20 bg-[#14082c] px-4 text-sm font-bold text-white placeholder-slate-400 outline-none focus:border-amber-400 md:w-80"
        />
      </div>

      {/* Grade Courses Grid */}
      {stageFilter !== 'bundles' && (
        <section aria-label="Grade Programs">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => {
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
                  className={`flex flex-col justify-between rounded-3xl border-2 bg-gradient-to-br ${course.accent} bg-[#160b38]/95 p-5 shadow-xl transition hover:border-purple-300/60 ${
                    course.hasPlayableDemo ? 'border-amber-400/60' : 'border-purple-400/30'
                  }`}
                >
                  <div>
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#100626] text-2xl shadow-inner">
                          {course.icon}
                        </span>
                        <div>
                          <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                            {course.gradeCode} · {course.ageRange}
                          </span>
                          <h2 className="font-display text-lg font-black text-white leading-snug">
                            {course.title}
                          </h2>
                        </div>
                      </div>
                      {course.featuredTag && (
                        <span className="shrink-0 rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-black text-[#12072f]">
                          {course.featuredTag}
                        </span>
                      )}
                    </div>

                    <p className="text-xs font-bold leading-relaxed text-slate-200 sm:text-sm">
                      {course.summary}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {course.topics.map((topic) => (
                        <span
                          key={topic}
                          className="rounded-lg border border-white/10 bg-black/25 px-2.5 py-1 text-[11px] font-extrabold text-purple-100"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 border-t border-white/15 pt-4">
                    <div className="mb-3 flex items-baseline justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-300">
                          {previewTier.toUpperCase()} · {previewCycle}
                        </span>
                        <div className="text-[11px] font-extrabold text-emerald-300">
                          3-Day Free Trial · {course.modulesCount} modules
                        </div>
                      </div>
                      <div className="font-display text-xl font-black text-amber-300">
                        {formatMoney(priced.netBeforePromo, countryCode)}
                        <span className="text-xs font-bold text-slate-300">
                          /{previewCycle === 'annual' ? 'yr' : 'mo'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => (added ? openDrawer() : quickAdd(course))}
                        className={`min-h-[48px] rounded-full px-3 font-display text-xs font-black transition sm:text-sm ${
                          added
                            ? 'border-2 border-emerald-400 bg-emerald-500/20 text-emerald-200'
                            : 'bg-amber-400 text-[#12072f] hover:brightness-105'
                        }`}
                      >
                        {added ? 'Added ✓' : 'Add to Cart'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfigTarget(course)}
                        className="min-h-[48px] rounded-full border border-white/25 bg-white/10 px-3 font-display text-xs font-black text-white hover:bg-white/20 sm:text-sm"
                      >
                        Configure Plan
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        course.hasPlayableDemo ? navigate('/lesson') : setExploreCourse(course)
                      }
                      className="mt-2 min-h-[44px] w-full rounded-full border border-purple-300/30 bg-purple-950/50 px-3 text-xs font-extrabold text-purple-200 transition hover:bg-purple-900/60"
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
            <div className="rounded-3xl border border-white/15 bg-[#160b38]/80 p-8 text-center">
              <p className="font-display text-xl font-black text-white">
                No grades matched "{searchQuery}"
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStageFilter('all');
                }}
                className="mt-3 min-h-[48px] rounded-full bg-amber-400 px-6 font-display text-sm font-black text-[#12072f]"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>
      )}

      {/* Bundles & IntelliaPlay Section */}
      {showBundles && (
        <section aria-label="Bundles and Add-Ons" className="mt-10">
          <h2 className="mb-4 font-display text-2xl font-black text-white">
            Multi-Grade Bundles & IntelliaPlay Add-On
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {COURSE_BUNDLES.map((bundle) => {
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
                  className="flex flex-col justify-between rounded-3xl border-2 border-purple-400/35 bg-[#180c3d]/95 p-5 shadow-xl"
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="rounded-full bg-purple-500/25 px-2.5 py-1 text-[11px] font-black text-purple-200">
                        Stage Pack
                      </span>
                      <span className="text-2xl">{bundle.icon}</span>
                    </div>
                    <h3 className="font-display text-lg font-black text-white">{bundle.title}</h3>
                    <p className="mt-1 text-xs font-extrabold text-amber-300">{bundle.gradeLabel}</p>
                    <p className="mt-2 text-xs font-semibold text-slate-300">{bundle.summary}</p>
                  </div>

                  <div className="mt-4 border-t border-white/10 pt-3">
                    <div className="mb-2.5 flex items-baseline justify-between">
                      <span className="text-xs font-bold text-slate-300">
                        {previewTier.toUpperCase()}
                      </span>
                      <span className="font-display text-lg font-black text-amber-300">
                        {formatMoney(priced.netBeforePromo, countryCode)}/
                        {previewCycle === 'annual' ? 'yr' : 'mo'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => (added ? openDrawer() : quickAdd(bundle))}
                        className={`min-h-[48px] rounded-full px-3 font-display text-xs font-black ${
                          added
                            ? 'border border-emerald-400 bg-emerald-500/20 text-emerald-200'
                            : 'bg-amber-400 text-[#12072f]'
                        }`}
                      >
                        {added ? 'Added ✓' : 'Add to Cart'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfigTarget(bundle)}
                        className="min-h-[48px] rounded-full border border-white/25 bg-white/10 px-3 font-display text-xs font-black text-white"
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
                <article className="flex flex-col justify-between rounded-3xl border-2 border-emerald-400/50 bg-[#0d2229]/95 p-5 shadow-xl">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-black text-emerald-300">
                        {addon.badge}
                      </span>
                      <span className="text-2xl">{addon.icon}</span>
                    </div>
                    <h3 className="font-display text-lg font-black text-white">{addon.name}</h3>
                    <p className="mt-2 text-xs font-semibold text-slate-200">{addon.tagline}</p>
                  </div>

                  <div className="mt-4 border-t border-white/10 pt-3">
                    <div className="mb-2.5 flex items-baseline justify-between">
                      <span className="text-xs font-bold text-slate-300">Standalone</span>
                      <span className="font-display text-lg font-black text-emerald-300">
                        {formatMoney(priced.netBeforePromo, countryCode)}/
                        {previewCycle === 'annual' ? 'yr' : 'mo'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => (added ? openDrawer() : quickAdd(addon))}
                        className={`min-h-[48px] rounded-full px-3 font-display text-xs font-black ${
                          added
                            ? 'border border-emerald-400 bg-emerald-500/20 text-emerald-200'
                            : 'bg-emerald-400 text-[#082015]'
                        }`}
                      >
                        {added ? 'Added ✓' : 'Add to Cart'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfigTarget(addon)}
                        className="min-h-[48px] rounded-full border border-white/25 bg-white/10 px-3 font-display text-xs font-black text-white"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExploreCourse(null);
          }}
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-purple-400/40 bg-[#150936] p-6 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{exploreCourse.icon}</span>
                <div>
                  <div className="text-xs font-black uppercase text-amber-300">
                    {exploreCourse.gradeCode} · {exploreCourse.ageRange}
                  </div>
                  <h3 className="font-display text-2xl font-black">{exploreCourse.title}</h3>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close syllabus modal"
                onClick={() => setExploreCourse(null)}
                className="tap-target rounded-2xl border border-white/20 bg-white/10 font-black"
              >
                ✕
              </button>
            </div>

            <p className="mt-3 text-sm font-semibold text-slate-200">{exploreCourse.summary}</p>

            <div className="mt-4 rounded-2xl border border-white/15 bg-black/25 p-4">
              <div className="mb-2 text-xs font-black uppercase text-purple-200">
                Included Core Units ({exploreCourse.modulesCount} Modules)
              </div>
              <ul className="space-y-1.5 text-sm font-bold text-slate-100">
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
                className="min-h-[48px] flex-1 rounded-full bg-amber-400 px-5 font-display text-sm font-black text-[#12072f]"
              >
                Add {exploreCourse.gradeCode} to Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  setExploreCourse(null);
                  navigate('/lesson');
                }}
                className="min-h-[48px] rounded-full border border-white/25 bg-white/10 px-4 font-display text-xs font-black text-white"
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
