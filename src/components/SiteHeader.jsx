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
    <header className="sticky top-0 z-40 w-full border-b border-[#E2E8F0] bg-[#FFFFFF]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="tap-target flex items-center gap-2.5 rounded-2xl px-1.5 text-left transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] font-heading text-xl font-extrabold text-white shadow-sm">
            π
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-heading text-lg font-extrabold tracking-tight text-[#0F172A] sm:text-xl">
              Intellia<span className="text-[#2563EB]">360</span>
            </span>
            <span className="hidden text-[11px] font-semibold tracking-wide text-[#64748B] sm:block">
              LKG–Grade 12 Math Universe
            </span>
          </span>
        </button>

        {/* Desktop Nav */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`relative min-h-[44px] px-3.5 py-2 font-heading text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  active
                    ? 'text-[#2563EB]'
                    : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-0.5 h-[2.5px] rounded-full bg-[#2563EB]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Country + Auth + Cart Counter */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Country / Currency selector */}
          <label className="sr-only" htmlFor="header-country-select">
            Country and Currency
          </label>
          <select
            id="header-country-select"
            value={cartState.countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            className="hidden min-h-[44px] cursor-pointer rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 text-xs font-bold text-[#0F172A] shadow-sm transition hover:border-[#CBD5E1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] sm:block"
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
                className="min-h-[44px] rounded-full bg-[#2563EB] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                👤 {user.name.split(' ')[0]}
              </button>
              <button
                type="button"
                onClick={signOut}
                className="min-h-[44px] rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 text-xs font-bold text-[#334155] transition hover:bg-[#F8FAFC] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('/login')}
              className="hidden min-h-[44px] rounded-full bg-[#2563EB] px-5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] sm:inline-flex sm:items-center"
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
            className="tap-target relative inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 font-heading text-sm font-bold text-[#0F172A] shadow-sm transition hover:border-[#2563EB]/50 hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <svg
              className="h-5 w-5 text-[#0F172A]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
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
              className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#2563EB] px-1.5 text-xs font-extrabold text-white"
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
            className="tap-target inline-flex items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] shadow-sm lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`min-h-[48px] w-full rounded-2xl px-4 text-left font-heading text-base font-bold transition ${
                    active
                      ? 'border-l-4 border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                      : 'text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[#F1F5F9] pt-3">
              <select
                aria-label="Country and Currency"
                value={cartState.countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="min-h-[48px] flex-1 rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-4 text-sm font-bold text-[#0F172A]"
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
                  className="min-h-[48px] rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-sm font-bold text-[#0F172A]"
                >
                  Sign Out ({user.name.split(' ')[0]})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNav('/login')}
                  className="min-h-[48px] rounded-full bg-[#2563EB] px-6 font-heading text-sm font-bold text-white"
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
