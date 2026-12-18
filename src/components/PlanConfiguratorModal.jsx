import React, { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import {
  MAX_CHILD_SEATS,
  formatMoney,
  priceLineItem,
} from '../utils/pricing.js';

export function PlanConfiguratorModal({ target, onClose }) {
  const { cartState, addItem, isInCart } = useCart();
  const modalRef = useRef(null);
  const existingItem = target
    ? cartState.items.find((i) => i.catalogId === target.id)
    : null;

  const [tier, setTier] = useState(existingItem?.tier || 'plus');
  const [billingCycle, setBillingCycle] = useState(existingItem?.billingCycle || 'annual');
  const [billingMode, setBillingMode] = useState(existingItem?.billingMode || 'auto_renew');
  const [childSeats, setChildSeats] = useState(existingItem?.childSeats || 1);
  const [includeIntelliaPlay, setIncludeIntelliaPlay] = useState(
    existingItem?.includeIntelliaPlay ?? false
  );

  useEffect(() => {
    if (!target) return;
    setTier(existingItem?.tier || 'plus');
    setBillingCycle(existingItem?.billingCycle || 'annual');
    setBillingMode(existingItem?.billingMode || 'auto_renew');
    setChildSeats(existingItem?.childSeats || 1);
    setIncludeIntelliaPlay(existingItem?.includeIntelliaPlay ?? false);
  }, [target, existingItem]);

  useEffect(() => {
    if (!target) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [target, onClose]);

  if (!target) return null;

  const isAddon = target.kind === 'addon' || target.id === 'intellia-play';
  const preview = priceLineItem(
    {
      id: target.id,
      catalogId: target.id,
      kind: isAddon ? 'addon' : target.kind === 'bundle' ? 'bundle' : 'course',
      title: target.title || target.name,
      gradeCode: target.gradeCode || '',
      tier,
      billingCycle,
      billingMode,
      childSeats,
      includeIntelliaPlay: isAddon ? false : includeIntelliaPlay,
      icon: target.icon || '📘',
    },
    cartState.countryCode
  );

  const alreadyInCart = isInCart(target.id);

  const handleConfirm = () => {
    addItem(
      {
        id: target.id,
        catalogId: target.id,
        kind: preview.kind,
        title: target.title || target.name,
        gradeCode: target.gradeCode || '',
        tier,
        billingCycle,
        billingMode,
        childSeats,
        includeIntelliaPlay: isAddon ? false : includeIntelliaPlay,
        icon: target.icon || '📘',
      },
      { openDrawerOnAdd: true }
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="config-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="flex max-h-[94dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border-2 border-purple-400/40 bg-[#150936] text-white shadow-2xl fade-in-up"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-900/70 text-2xl">
              {target.icon || '📘'}
            </span>
            <div>
              <h2 id="config-modal-title" className="font-display text-lg font-black sm:text-xl">
                Configure {target.title || target.name}
              </h2>
              <p className="text-xs font-bold text-purple-200/80">
                Customize tier, billing & family seats
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close plan configurator"
            onClick={onClose}
            className="tap-target flex items-center justify-center rounded-2xl border border-white/20 bg-white/10 font-black hover:bg-white/20"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Tier selection */}
          {!isAddon && (
            <div>
              <p className="mb-2 text-xs font-black uppercase tracking-wider text-amber-300">
                1. Membership Tier
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: 'plus', name: 'Plus', desc: '75 AI Tutor Q/day · 3x Gems' },
                  { id: 'ultra', name: 'Ultra', desc: '200 AI Tutor Q/day · +500 Gems/mo' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTier(opt.id)}
                    className={`min-h-[56px] rounded-2xl border-2 p-3 text-left transition ${
                      tier === opt.id
                        ? 'border-amber-400 bg-amber-400/15'
                        : 'border-white/15 bg-white/5 hover:border-white/30'
                    }`}
                  >
                    <div className="font-display text-base font-black text-white">{opt.name}</div>
                    <div className="text-xs font-bold text-slate-300">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Billing Cycle */}
          <div>
            <p className="mb-2 text-xs font-black uppercase tracking-wider text-amber-300">
              {isAddon ? '1.' : '2.'} Billing Cycle
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`min-h-[52px] rounded-2xl border-2 px-4 py-2.5 text-left transition ${
                  billingCycle === 'monthly'
                    ? 'border-purple-400 bg-purple-600/30'
                    : 'border-white/15 bg-white/5 hover:border-white/30'
                }`}
              >
                <div className="font-display text-sm font-black">Monthly</div>
                <div className="text-xs font-bold text-slate-300">Flexible month-to-month</div>
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`min-h-[52px] rounded-2xl border-2 px-4 py-2.5 text-left transition ${
                  billingCycle === 'annual'
                    ? 'border-purple-400 bg-purple-600/30'
                    : 'border-white/15 bg-white/5 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-black">Annual</span>
                  <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-black text-emerald-300">
                    Save ~30%
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-300">Best yearly value</div>
              </button>
            </div>
          </div>

          {/* Billing Mode (Auto-Renew vs Pay Once) */}
          <div>
            <p className="mb-2 text-xs font-black uppercase tracking-wider text-amber-300">
              {isAddon ? '2.' : '3.'} Payment Mode & 3-Day Free Trial
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setBillingMode('auto_renew')}
                className={`min-h-[52px] rounded-2xl border-2 px-4 py-2.5 text-left transition ${
                  billingMode === 'auto_renew'
                    ? 'border-emerald-400 bg-emerald-500/15'
                    : 'border-white/15 bg-white/5 hover:border-white/30'
                }`}
              >
                <div className="font-display text-sm font-black text-emerald-200">
                  Auto-Renew
                </div>
                <div className="text-xs font-bold text-emerald-300/90">
                  Includes 3-Day Free Trial ✨
                </div>
              </button>
              <button
                type="button"
                onClick={() => setBillingMode('pay_once')}
                className={`min-h-[52px] rounded-2xl border-2 px-4 py-2.5 text-left transition ${
                  billingMode === 'pay_once'
                    ? 'border-amber-400 bg-amber-400/15'
                    : 'border-white/15 bg-white/5 hover:border-white/30'
                }`}
              >
                <div className="font-display text-sm font-black text-white">Pay Once</div>
                <div className="text-xs font-bold text-slate-300">
                  No recurring mandate · Starts now
                </div>
              </button>
            </div>
          </div>

          {/* Child Seats (1-4) */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-black uppercase tracking-wider text-amber-300">
                {isAddon ? '3.' : '4.'} Family Child Seats (Up to 4)
              </p>
              {preview.familySavings > 0 && (
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-extrabold text-emerald-300">
                  Saving {formatMoney(preview.familySavings, cartState.countryCode)}
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setChildSeats(n)}
                  className={`min-h-[48px] rounded-2xl border-2 font-display text-sm font-black transition ${
                    childSeats === n
                      ? 'border-amber-400 bg-amber-400 text-[#12072f]'
                      : 'border-white/15 bg-white/5 text-white hover:border-white/30'
                  }`}
                >
                  {n} {n === 1 ? 'Child' : 'Kids'}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs font-bold text-slate-300">
              Family Discount: 20% off Child 2 · 30% off Child 3 · 40% off Child 4
            </p>
          </div>

          {/* IntelliaPlay Add-on Bundle */}
          {!isAddon && (
            <label className="flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-purple-400/30 bg-[#1e0f48] px-4 py-3">
              <div>
                <div className="font-display text-sm font-black text-white">
                  🎮 Bundle IntelliaPlay Arena (25% Off Add-On)
                </div>
                <div className="text-xs font-bold text-slate-300">
                  Quest maps, timed challenges, streaks & leaderboards for {childSeats} seat
                  {childSeats > 1 ? 's' : ''}
                </div>
              </div>
              <input
                type="checkbox"
                checked={includeIntelliaPlay}
                onChange={(e) => setIncludeIntelliaPlay(e.target.checked)}
                className="h-5 w-5 accent-amber-400"
              />
            </label>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 bg-[#0e0526] px-5 py-4">
          <div>
            <div className="text-xs font-bold text-slate-300">
              {preview.trialEligible ? '3-Day Free Trial, then' : 'Pay Once Total'}
            </div>
            <div className="font-display text-2xl font-black text-amber-300">
              {formatMoney(preview.netBeforePromo, cartState.countryCode)}
              <span className="ml-1 text-xs font-bold text-slate-300">
                /{billingCycle === 'annual' ? 'yr' : 'mo'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="min-h-[48px] rounded-full bg-amber-400 px-6 font-display text-sm font-black text-[#12072f] shadow-lg transition hover:brightness-105"
          >
            {alreadyInCart ? 'Update Cart ✓' : 'Add to Cart →'}
          </button>
        </div>
      </div>
    </div>
  );
}
