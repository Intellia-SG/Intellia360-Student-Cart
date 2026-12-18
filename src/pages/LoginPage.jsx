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
      <div className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-10">
        <div className="glass-card border-purple-400/40 p-6 text-center sm:p-8">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-3xl">
            ✓
          </div>
          <h1 className="font-display text-2xl font-black text-white">
            Signed in as {user.name}
          </h1>
          <p className="mt-1 text-sm font-bold text-slate-300">
            {user.email} · {user.role === 'parent' ? 'Parent Account' : 'Student Account'}
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => navigate(nextPath)}
              className="min-h-[48px] w-full rounded-full bg-amber-400 px-5 font-display text-sm font-black text-[#12072f]"
            >
              Continue →
            </button>
            <button
              type="button"
              onClick={signOut}
              className="min-h-[48px] w-full rounded-full border border-white/20 bg-white/10 px-5 font-display text-sm font-black text-white"
            >
              Switch / Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-10">
      <div className="glass-card border-purple-400/40 p-6 sm:p-8">
        <div className="mb-4 text-center">
          <span className="inline-block rounded-full bg-purple-500/25 px-3 py-1 text-xs font-black text-purple-200">
            Intellia360 Account
          </span>
          <h1 className="mt-2 font-display text-3xl font-black text-white">
            Sign In or Create Account
          </h1>
          <p className="mt-1 text-xs font-bold text-slate-300 sm:text-sm">
            Access your parent dashboard, linked child profiles, and saved memberships.
          </p>
        </div>

        {totals.totalItemCount > 0 && (
          <div className="mb-4 rounded-2xl border border-emerald-400/40 bg-emerald-950/45 px-4 py-2.5 text-xs font-extrabold text-emerald-200">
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
                className={`min-h-[48px] rounded-2xl border-2 text-xs font-black transition sm:text-sm ${
                  role === opt.id
                    ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                    : 'border-white/15 bg-black/25 text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="login-name" className="mb-1 block text-xs font-black text-slate-200">
              Full Name (optional for returning users)
            </label>
            <input
              id="login-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              className="min-h-[48px] w-full rounded-2xl border border-white/20 bg-[#0d0524] px-4 text-sm font-bold text-white placeholder-slate-400 outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label htmlFor="login-email" className="mb-1 block text-xs font-black text-slate-200">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="parent@example.com"
              className="min-h-[48px] w-full rounded-2xl border border-white/20 bg-[#0d0524] px-4 text-sm font-bold text-white placeholder-slate-400 outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1 block text-xs font-black text-slate-200"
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
              className="min-h-[48px] w-full rounded-2xl border border-white/20 bg-[#0d0524] px-4 text-sm font-bold text-white placeholder-slate-400 outline-none focus:border-amber-400"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-400/50 bg-rose-950/60 px-4 py-2.5 text-xs font-extrabold text-rose-200"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="min-h-[50px] w-full rounded-full bg-amber-400 px-6 font-display text-base font-black text-[#12072f] shadow-lg transition hover:brightness-105"
          >
            Sign In & Sync Cart →
          </button>
        </form>
      </div>
    </div>
  );
}
