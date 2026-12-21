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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="config-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="flex max-h-[94dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] shadow-2xl fade-in-up"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F1F5F9] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E0F2FE] text-2xl">
              {target.icon || '📘'}
            </span>
            <div>
              <h2 id="config-modal-title" className="font-heading text-lg font-extrabold text-[#0F172A] sm:text-xl">
                Configure <span className="text-[#6366F1]">{target.title || target.name}</span>
              </h2>
              <p className="text-xs font-semibold text-[#64748B]">
                Customize tier, billing schedule & family seats
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close plan configurator"
            onClick={onClose}
            className="tap-target flex items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] font-bold text-[#0F172A] hover:bg-[#E2E8F0]/60"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto bg-[#F8FAFC] p-5">
          {/* Tier selection */}
          {!isAddon && (
            <div>
              <p className="i360-eyebrow mb-2">1. Membership Tier</p>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: 'plus', name: 'Plus', desc: '75 AI Tutor Q/day · 3x Gems' },
                  { id: 'ultra', name: 'Ultra', desc: '200 AI Tutor Q/day · +500 Gems/mo' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTier(opt.id)}
                    className={`min-h-[58px] rounded-2xl border p-3.5 text-left transition ${
                      tier === opt.id
                        ? 'border-[#2563EB] bg-[#EFF6FF] shadow-sm'
                        : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="font-heading text-base font-extrabold text-[#0F172A]">{opt.name}</div>
                    <div className="text-xs font-semibold text-[#64748B]">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Billing Cycle */}
          <div>
            <p className="i360-eyebrow mb-2">{isAddon ? '1.' : '2.'} Billing Cycle</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`min-h-[54px] rounded-2xl border px-4 py-2.5 text-left transition ${
                  billingCycle === 'monthly'
                    ? 'border-[#2563EB] bg-[#EFF6FF]'
                    : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1]'
                }`}
              >
                <div className="font-heading text-sm font-extrabold text-[#0F172A]">Monthly</div>
                <div className="text-xs font-semibold text-[#64748B]">Flexible month-to-month</div>
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`min-h-[54px] rounded-2xl border px-4 py-2.5 text-left transition ${
                  billingCycle === 'annual'
                    ? 'border-[#2563EB] bg-[#EFF6FF]'
                    : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-heading text-sm font-extrabold text-[#0F172A]">Annual</span>
                  <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#16A34A]">
                    Save ~30%
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#64748B]">Best yearly value</div>
              </button>
            </div>
          </div>

          {/* Billing Mode */}
          <div>
            <p className="i360-eyebrow mb-2">
              {isAddon ? '2.' : '3.'} Payment Mode & 3-Day Free Trial
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setBillingMode('auto_renew')}
                className={`min-h-[54px] rounded-2xl border px-4 py-2.5 text-left transition ${
                  billingMode === 'auto_renew'
                    ? 'border-[#16A34A] bg-[#DCFCE7]/50'
                    : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1]'
                }`}
              >
                <div className="font-heading text-sm font-extrabold text-[#0F172A]">
                  Auto-Renew
                </div>
                <div className="text-xs font-bold text-[#16A34A]">
                  Includes 3-Day Free Trial ✨
                </div>
              </button>
              <button
                type="button"
                onClick={() => setBillingMode('pay_once')}
                className={`min-h-[54px] rounded-2xl border px-4 py-2.5 text-left transition ${
                  billingMode === 'pay_once'
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:border-[#CBD5E1]'
                }`}
              >
                <div className="font-heading text-sm font-extrabold">Pay Once</div>
                <div
                  className={`text-xs font-semibold ${
                    billingMode === 'pay_once' ? 'text-slate-300' : 'text-[#64748B]'
                  }`}
                >
                  No recurring mandate · Starts now
                </div>
              </button>
            </div>
          </div>

          {/* Child Seats (1-4) */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="i360-eyebrow">
                {isAddon ? '3.' : '4.'} Family Child Seats (Up to {MAX_CHILD_SEATS})
              </p>
              {preview.familySavings > 0 && (
                <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-bold text-[#16A34A]">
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
                  className={`min-h-[48px] rounded-full border font-heading text-sm font-bold transition ${
                    childSeats === n
                      ? 'i360-pill-active border-transparent shadow-sm'
                      : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {n} {n === 1 ? 'Child' : 'Kids'}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs font-semibold text-[#64748B]">
              Family Discount: 20% off Child 2 · 30% off Child 3 · 40% off Child 4
            </p>
          </div>

          {/* IntelliaPlay Add-on Bundle */}
          {!isAddon && (
            <label className="flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3 shadow-sm">
              <div>
                <div className="font-heading text-sm font-extrabold text-[#0F172A]">
                  🎮 Bundle IntelliaPlay Arena (25% Off Add-On)
                </div>
                <div className="text-xs font-semibold text-[#64748B]">
                  Quest maps, timed challenges, streaks & leaderboards for {childSeats} seat
                  {childSeats > 1 ? 's' : ''}
                </div>
              </div>
              <input
                type="checkbox"
                checked={includeIntelliaPlay}
                onChange={(e) => setIncludeIntelliaPlay(e.target.checked)}
                className="h-5 w-5 accent-[#2563EB]"
              />
            </label>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#FFFFFF] px-5 py-4">
          <div>
            <div className="text-xs font-semibold text-[#64748B]">
              {preview.trialEligible ? '3-Day Free Trial, then' : 'Pay Once Total'}
            </div>
            <div className="font-heading text-2xl font-extrabold text-[#0F172A]">
              {formatMoney(preview.netBeforePromo, cartState.countryCode)}
              <span className="ml-1 text-xs font-semibold text-[#64748B]">
                /{billingCycle === 'annual' ? 'yr' : 'mo'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="min-h-[48px] rounded-xl bg-[#2563EB] px-6 font-heading text-sm font-bold text-white shadow-sm transition hover:bg-[#1D4ED8]"
          >
            {alreadyInCart ? 'Update Cart ✓' : 'Add to Cart →'}
          </button>
        </div>
      </div>
    </div>
  );
}
