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
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-12">
        <div className="i360-card rounded-3xl p-6 text-center sm:p-8">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#EDE9FE] text-3xl">
            🔒
          </div>
          <h1 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Parent & Student <span className="text-[#6366F1]">Dashboard</span>
          </h1>
          <p className="mt-2 text-sm font-medium text-[#64748B]">
            Sign in to view your enrolled LKG–Grade 12 courses, manage up to 4 linked child profiles, and inspect active memberships.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/login?next=/dashboard')}
              className="min-h-[48px] rounded-xl bg-[#2563EB] px-6 font-heading text-sm font-bold text-white shadow-sm hover:bg-[#1D4ED8]"
            >
              Sign In to Continue →
            </button>
            <button
              type="button"
              onClick={() => navigate('/lesson')}
              className="min-h-[48px] rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-6 font-heading text-sm font-bold text-[#0F172A] hover:bg-[#F8FAFC]"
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
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-8 sm:px-6">
      <div className="i360-card mb-6 flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div>
          <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#16A34A]">
            {user.role === 'parent' ? 'Parent Hub' : 'Student Hub'}
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-[#0F172A]">
            Welcome back, <span className="text-[#6366F1]">{user.name}</span>
          </h1>
          <p className="text-sm font-medium text-[#64748B]">{user.email}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/lesson')}
            className="min-h-[48px] rounded-xl bg-[#2563EB] px-5 font-heading text-sm font-bold text-white shadow-sm hover:bg-[#1D4ED8]"
          >
            🎡 Launch Circumference Quest
          </button>
          <button
            type="button"
            onClick={() => navigate('/courses')}
            className="min-h-[48px] rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-5 font-heading text-sm font-bold text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            Browse Courses
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Linked Child Profiles (up to 4) */}
        <section className="i360-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-xl font-extrabold text-[#0F172A]">
              Linked Child Profiles ({user.children.length}/{MAX_CHILD_SEATS})
            </h2>
            <span className="rounded-full bg-[#EDE9FE] px-2.5 py-1 text-xs font-bold text-[#6366F1]">
              Family Discount Eligible
            </span>
          </div>

          <div className="space-y-2.5">
            {user.children.map((child, idx) => (
              <div
                key={child.id}
                className="flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3"
              >
                <div>
                  <div className="font-heading text-base font-extrabold text-[#0F172A]">
                    {child.name}{' '}
                    <span className="ml-1 rounded-full bg-[#E0F2FE] px-2 py-0.5 text-[11px] font-bold text-[#2563EB]">
                      {child.gradeCode}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#64748B]">
                    Link Code: <span className="font-mono text-[#0F172A]">{child.linkCode}</span> · Seat #{idx + 1}
                  </div>
                </div>
                {user.children.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove ${child.name}`}
                    onClick={() => handleRemoveChild(child.id)}
                    className="min-h-[44px] rounded-xl px-3 text-xs font-bold text-[#DC2626] hover:bg-[#FEE2E2]"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          {user.children.length < MAX_CHILD_SEATS && (
            <form onSubmit={handleAddChild} className="mt-4 flex flex-col gap-2 border-t border-[#F1F5F9] pt-4 sm:flex-row">
              <input
                type="text"
                value={newChildName}
                onChange={(e) => setNewChildName(e.target.value)}
                placeholder="Child's name"
                aria-label="Child name"
                className="min-h-[48px] flex-1 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 text-sm font-semibold text-[#0F172A] shadow-sm outline-none focus:border-[#2563EB]"
              />
              <select
                value={newChildGrade}
                onChange={(e) => setNewChildGrade(e.target.value)}
                aria-label="Child grade"
                className="min-h-[48px] rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 text-sm font-semibold text-[#0F172A] shadow-sm outline-none focus:border-[#2563EB]"
              >
                {GRADE_COURSES.map((g) => (
                  <option key={g.id} value={g.gradeCode}>
                    {g.gradeCode}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="min-h-[48px] rounded-xl bg-[#0F172A] px-4 font-heading text-xs font-bold text-white hover:bg-[#1E293B]"
              >
                + Add Child
              </button>
            </form>
          )}
        </section>

        {/* Active Memberships & Orders */}
        <section className="i360-card rounded-3xl p-5 sm:p-6">
          <h2 className="mb-4 font-heading text-xl font-extrabold text-[#0F172A]">
            Active Enrollments & Orders ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center">
              <p className="text-sm font-medium text-[#64748B]">
                No paid or trial memberships active yet.
              </p>
              <button
                type="button"
                onClick={() => navigate('/pricing')}
                className="mt-3 min-h-[48px] rounded-xl bg-[#2563EB] px-5 font-heading text-xs font-bold text-white hover:bg-[#1D4ED8]"
              >
                Start 3-Day Free Trial →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => (
                <div
                  key={ord.orderId}
                  className="rounded-2xl border border-[#BBF7D0] bg-[#DCFCE7]/25 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#0F172A]">
                      {ord.orderId}
                    </span>
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#16A34A]">
                      {ord.isTrial ? '3-Day Trial Active' : 'Active'}
                    </span>
                  </div>
                  <ul className="mt-2 space-y-1 text-xs font-semibold text-[#334155]">
                    {ord.items.map((item) => (
                      <li key={item.catalogId}>
                        • {item.title} ({item.tier?.toUpperCase() || 'ADD-ON'} ·{' '}
                        {item.childSeats} seat{item.childSeats > 1 ? 's' : ''})
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 flex items-center justify-between border-t border-[#E2E8F0] pt-2 text-xs font-bold text-[#64748B]">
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
