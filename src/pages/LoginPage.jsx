import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useRouter } from '../context/RouterContext.jsx';

export function LoginPage() {
  const { signIn, isAuthenticated, user, signOut } = useAuth();
  const { totals } = useCart();
  const { navigate, searchParams } = useRouter();

  const nextPath = searchParams.get('next') || '/dashboard';

  const [email, setEmail] = useState(import.meta.env.VITE_TEST_USER_EMAIL || '');
  const [password, setPassword] = useState(import.meta.env.VITE_TEST_USER_PASSWORD || '');
  const [name, setName] = useState('');
  const [role, setRole] = useState('parent');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = signIn({ email, password, name, role });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(nextPath);
  };

  if (isAuthenticated && user) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-10">
        <div className="i360-card rounded-3xl p-6 text-center sm:p-8">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#DCFCE7] text-3xl text-[#16A34A]">
            ✓
          </div>
          <h1 className="font-heading text-2xl font-extrabold text-[#0F172A]">
            Signed in as {user.name}
          </h1>
          <p className="mt-1 text-sm font-medium text-[#64748B]">
            {user.email} · {user.role === 'parent' ? 'Parent Account' : 'Student Account'}
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => navigate(nextPath)}
              className="min-h-[48px] w-full rounded-xl bg-[#2563EB] px-5 font-heading text-sm font-bold text-white hover:bg-[#1D4ED8]"
            >
              Continue →
            </button>
            <button
              type="button"
              onClick={signOut}
              className="min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-5 font-heading text-sm font-bold text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Switch / Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-10">
      <div className="i360-card rounded-3xl p-6 sm:p-8">
        <div className="mb-5 text-center">
          <span className="i360-eyebrow">Intellia360 Account</span>
          <h1 className="mt-1 font-heading text-3xl font-extrabold text-[#0F172A]">
            Sign In or <span className="text-[#6366F1]">Create Account</span>
          </h1>
          <p className="mt-1.5 text-xs font-medium text-[#64748B] sm:text-sm">
            Access your parent dashboard, linked child profiles, and saved memberships.
          </p>
        </div>

        {totals.totalItemCount > 0 && (
          <div className="mb-4 rounded-2xl border border-[#BBF7D0] bg-[#DCFCE7]/60 px-4 py-2.5 text-xs font-bold text-[#166534]">
            🛒 Your {totals.totalItemCount} guest cart item
            {totals.totalItemCount > 1 ? 's' : ''} will automatically merge into your account after sign-in.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'parent', label: '👨‍👩‍👧 Parent Account' },
              { id: 'student', label: '🎓 Student Account' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRole(opt.id)}
                className={`min-h-[48px] rounded-full border text-xs font-bold transition sm:text-sm ${
                  role === opt.id
                    ? 'i360-pill-active border-transparent shadow-sm'
                    : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="login-name" className="mb-1 block text-xs font-bold text-[#334155]">
              Full Name (optional for returning users)
            </label>
            <input
              id="login-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              className="min-h-[48px] w-full rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#0F172A] placeholder-[#94A3B8] shadow-sm outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label htmlFor="login-email" className="mb-1 block text-xs font-bold text-[#334155]">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="parent@example.com"
              className="min-h-[48px] w-full rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#0F172A] placeholder-[#94A3B8] shadow-sm outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1 block text-xs font-bold text-[#334155]"
            >
              Password (6+ characters)
            </label>
            <input
              id="login-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="min-h-[48px] w-full rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#0F172A] placeholder-[#94A3B8] shadow-sm outline-none focus:border-[#2563EB]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-xs font-bold text-[#B91C1C]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="min-h-[50px] w-full rounded-xl bg-[#2563EB] px-6 font-heading text-base font-bold text-white shadow-sm transition hover:bg-[#1D4ED8]"
          >
            Sign In & Sync Cart →
          </button>
        </form>
      </div>
    </div>
  );
}
