import React, { useState } from 'react';
import { useRouter } from '../context/RouterContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { COUNTRIES } from '../utils/pricing.js';

const NAV_ITEMS = [
  { path: '/', label: 'Home' },
  { path: '/courses', label: 'Courses' },
  { path: '/pricing', label: 'Pricing' },
  { path: '/lesson', label: 'Grade 6 Lab' },
  { path: '/dashboard', label: 'Dashboard' },
];

export function SiteHeader() {
  const { pathname, navigate } = useRouter();
  const { cartState, totals, setCountryCode, openDrawer } = useCart();
  const { user, isAuthenticated, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (path) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/15 bg-[#12072f]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="tap-target flex items-center gap-2.5 rounded-2xl px-2 text-left transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 font-display text-xl font-black text-[#12072f] shadow-[0_0_18px_rgba(250,204,21,0.5)]">
            π
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-black tracking-tight text-white sm:text-xl">
              Intellia<span className="text-amber-400">360</span>
            </span>
            <span className="hidden text-[11px] font-extrabold tracking-wide text-purple-200/80 sm:block">
              LKG–Grade 12 Math Universe
            </span>
          </span>
        </button>

        {/* Desktop Nav */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 rounded-full border border-white/15 bg-[#1a0d3f]/90 px-2 py-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`min-h-[42px] rounded-full px-4 py-1.5 font-display text-sm font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  active
                    ? 'bg-[#3b1c8c] text-white shadow-[0_0_14px_rgba(168,85,247,0.45)] border border-white/40'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Country + Auth + Cart Counter */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Country / Currency selector */}
          <label className="sr-only" htmlFor="header-country-select">
            Country and Currency
          </label>
          <select
            id="header-country-select"
            value={cartState.countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            className="hidden min-h-[48px] cursor-pointer rounded-2xl border border-white/20 bg-[#1a0d3f] px-3 text-xs font-extrabold text-white transition hover:border-purple-300/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:block"
          >
            {Object.values(COUNTRIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.currency} ({c.symbol.trim()})
              </option>
            ))}
          </select>

          {/* Auth CTA */}
          {isAuthenticated ? (
            <div className="hidden items-center gap-1.5 md:flex">
              <button
                type="button"
                onClick={() => handleNav('/dashboard')}
                className="min-h-[48px] rounded-2xl border border-emerald-400/40 bg-emerald-950/60 px-3.5 text-xs font-extrabold text-emerald-200 transition hover:bg-emerald-900/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                👤 {user.name.split(' ')[0]}
              </button>
              <button
                type="button"
                onClick={signOut}
                className="min-h-[48px] rounded-2xl border border-white/15 bg-white/5 px-3 text-xs font-extrabold text-slate-300 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('/login')}
              className="hidden min-h-[48px] rounded-2xl border border-purple-300/40 bg-purple-900/50 px-4 text-xs font-extrabold text-white transition hover:bg-purple-800/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:inline-flex sm:items-center"
            >
              Sign In
            </button>
          )}

          {/* Live Cart Counter & Drawer Trigger */}
          <button
            type="button"
            data-testid="header-cart-trigger"
            aria-label={`Open shopping cart, ${totals.totalItemCount} item${totals.totalItemCount === 1 ? '' : 's'}`}
            onClick={(e) => openDrawer(e.currentTarget)}
            className="tap-target relative inline-flex items-center gap-2 rounded-2xl border-2 border-amber-400/60 bg-[#1e0f48] px-3.5 py-2 font-display text-sm font-black text-white shadow-[0_0_18px_rgba(250,204,21,0.22)] transition hover:scale-[1.03] hover:border-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <svg
              className="h-5 w-5 text-amber-300"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <span className="hidden sm:inline">Cart</span>
            <span
              data-testid="header-cart-count"
              className={`inline-flex h-6 min-w-[24px] items-center justify-center rounded-full px-1.5 text-xs font-black ${
                totals.totalItemCount > 0
                  ? 'bg-amber-400 text-[#12072f]'
                  : 'bg-white/15 text-slate-200'
              }`}
            >
              {totals.totalItemCount}
            </span>
          </button>

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="tap-target inline-flex items-center justify-center rounded-2xl border border-white/20 bg-[#1a0d3f] text-white lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-white/15 bg-[#12072f] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`min-h-[48px] w-full rounded-2xl px-4 text-left font-display text-base font-extrabold transition ${
                    active
                      ? 'bg-[#3b1c8c] text-white border border-white/30'
                      : 'bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
              <select
                aria-label="Country and Currency"
                value={cartState.countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="min-h-[48px] flex-1 rounded-2xl border border-white/20 bg-[#1a0d3f] px-3 text-sm font-extrabold text-white"
              >
                {Object.values(COUNTRIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.name} ({c.currency})
                  </option>
                ))}
              </select>

              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    setMobileMenuOpen(false);
                  }}
                  className="min-h-[48px] rounded-2xl border border-white/20 bg-white/10 px-4 text-sm font-extrabold text-white"
                >
                  Sign Out ({user.name.split(' ')[0]})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNav('/login')}
                  className="min-h-[48px] rounded-2xl bg-amber-400 px-5 font-display text-sm font-black text-[#12072f]"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
