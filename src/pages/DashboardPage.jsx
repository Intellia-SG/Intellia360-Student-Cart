import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useRouter } from '../context/RouterContext.jsx';
import { GRADE_COURSES } from '../data/catalog.js';
import { MAX_CHILD_SEATS, formatMoney } from '../utils/pricing.js';

export function DashboardPage() {
  const { user, isAuthenticated, orders, updateChildProfiles } = useAuth();
  const { navigate } = useRouter();
  const [newChildName, setNewChildName] = useState('');
  const [newChildGrade, setNewChildGrade] = useState('Grade 6');

  if (!isAuthenticated || !user) {
    return (
      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-12">
        <div className="glass-card border-purple-400/40 p-6 text-center sm:p-8">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-purple-900/60 text-3xl">
            🔒
          </div>
          <h1 className="font-display text-2xl font-black text-white sm:text-3xl">
            Parent & Student Dashboard
          </h1>
          <p className="mt-2 text-sm font-semibold text-slate-300">
            Sign in to view your enrolled LKG–Grade 12 courses, manage up to 4 linked child profiles, and inspect active memberships.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/login?next=/dashboard')}
              className="min-h-[48px] rounded-full bg-amber-400 px-6 font-display text-sm font-black text-[#12072f]"
            >
              Sign In to Continue →
            </button>
            <button
              type="button"
              onClick={() => navigate('/lesson')}
              className="min-h-[48px] rounded-full border border-white/25 bg-white/10 px-6 font-display text-sm font-black text-white"
            >
              Try Free Grade 6 Lesson
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleAddChild = (e) => {
    e.preventDefault();
    if (!newChildName.trim() || user.children.length >= MAX_CHILD_SEATS) return;
    updateChildProfiles([
      ...user.children,
      {
        name: newChildName.trim(),
        gradeCode: newChildGrade,
      },
    ]);
    setNewChildName('');
  };

  const handleRemoveChild = (childId) => {
    if (user.children.length <= 1) return;
    updateChildProfiles(user.children.filter((c) => c.id !== childId));
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-3xl border border-purple-400/35 bg-[#160b38]/95 p-6 sm:flex-row sm:items-center">
        <div>
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-black text-emerald-300">
            {user.role === 'parent' ? 'Parent Hub' : 'Student Hub'}
          </span>
          <h1 className="mt-2 font-display text-3xl font-black text-white">
            Welcome back, {user.name}
          </h1>
          <p className="text-sm font-bold text-slate-300">{user.email}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/lesson')}
            className="min-h-[48px] rounded-full bg-amber-400 px-5 font-display text-sm font-black text-[#12072f]"
          >
            🎡 Launch Circumference Quest
          </button>
          <button
            type="button"
            onClick={() => navigate('/courses')}
            className="min-h-[48px] rounded-full border border-white/25 bg-white/10 px-5 font-display text-sm font-black text-white"
          >
            Browse Courses
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Linked Child Profiles (up to 4) */}
        <section className="rounded-3xl border border-purple-400/35 bg-[#160b38]/90 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-black text-white">
              Linked Child Profiles ({user.children.length}/{MAX_CHILD_SEATS})
            </h2>
            <span className="text-xs font-extrabold text-purple-200">
              Family Discount Eligible
            </span>
          </div>

          <div className="space-y-2.5">
            {user.children.map((child, idx) => (
              <div
                key={child.id}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/25 px-4 py-3"
              >
                <div>
                  <div className="font-display text-base font-black text-white">
                    {child.name}{' '}
                    <span className="ml-1 rounded-full bg-purple-500/30 px-2 py-0.5 text-[11px] text-purple-200">
                      {child.gradeCode}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-300">
                    Link Code: <span className="font-mono text-amber-300">{child.linkCode}</span> · Seat #{idx + 1}
                  </div>
                </div>
                {user.children.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove ${child.name}`}
                    onClick={() => handleRemoveChild(child.id)}
                    className="min-h-[44px] rounded-xl px-3 text-xs font-black text-rose-300 hover:bg-white/10"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          {user.children.length < MAX_CHILD_SEATS && (
            <form onSubmit={handleAddChild} className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4 sm:flex-row">
              <input
                type="text"
                value={newChildName}
                onChange={(e) => setNewChildName(e.target.value)}
                placeholder="Child's name"
                aria-label="Child name"
                className="min-h-[48px] flex-1 rounded-2xl border border-white/20 bg-[#0d0524] px-3 text-sm font-bold text-white"
              />
              <select
                value={newChildGrade}
                onChange={(e) => setNewChildGrade(e.target.value)}
                aria-label="Child grade"
                className="min-h-[48px] rounded-2xl border border-white/20 bg-[#0d0524] px-3 text-sm font-bold text-white"
              >
                {GRADE_COURSES.map((g) => (
                  <option key={g.id} value={g.gradeCode}>
                    {g.gradeCode}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="min-h-[48px] rounded-2xl bg-emerald-400 px-4 font-display text-xs font-black text-[#082015]"
              >
                + Add Child
              </button>
            </form>
          )}
        </section>

        {/* Active Memberships & Orders */}
        <section className="rounded-3xl border border-purple-400/35 bg-[#160b38]/90 p-5">
          <h2 className="mb-4 font-display text-xl font-black text-white">
            Active Enrollments & Orders ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/20 bg-black/20 p-6 text-center">
              <p className="text-sm font-bold text-slate-300">
                No paid or trial memberships active yet.
              </p>
              <button
                type="button"
                onClick={() => navigate('/pricing')}
                className="mt-3 min-h-[48px] rounded-full bg-amber-400 px-5 font-display text-xs font-black text-[#12072f]"
              >
                Start 3-Day Free Trial →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => (
                <div
                  key={ord.orderId}
                  className="rounded-2xl border border-emerald-400/30 bg-black/25 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-black text-emerald-300">
                      {ord.orderId}
                    </span>
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-black text-emerald-200">
                      {ord.isTrial ? '3-Day Trial Active' : 'Active'}
                    </span>
                  </div>
                  <ul className="mt-2 space-y-1 text-xs font-bold text-slate-100">
                    {ord.items.map((item) => (
                      <li key={item.catalogId}>
                        • {item.title} ({item.tier?.toUpperCase() || 'ADD-ON'} ·{' '}
                        {item.childSeats} seat{item.childSeats > 1 ? 's' : ''})
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-xs font-extrabold text-slate-300">
                    <span>Paid today: {formatMoney(ord.dueToday, ord.countryCode)}</span>
                    <span>Plan total: {formatMoney(ord.totalAmount, ord.countryCode)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
