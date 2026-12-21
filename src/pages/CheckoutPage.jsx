import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useRouter } from '../context/RouterContext.jsx';
import { GRADE_COURSES } from '../data/catalog.js';
import {
  COUNTRIES,
  formatMoney,
  getPaymentMethodsForCountry,
} from '../utils/pricing.js';
import {
  confirmRazorpaySandboxPayment,
  createRazorpayOrder,
} from '../services/razorpayService.js';

export function CheckoutPage() {
  const { user, isAuthenticated, signIn, updateChildProfiles, recordOrder } = useAuth();
  const { cartState, totals, setCountryCode, clearCart } = useCart();
  const { navigate } = useRouter();

  const [step, setStep] = useState(isAuthenticated ? 2 : 1);

  // Step 1 inline auth state
  const [email, setEmail] = useState(import.meta.env.VITE_TEST_USER_EMAIL || '');
  const [password, setPassword] = useState(import.meta.env.VITE_TEST_USER_PASSWORD || '');
  const [parentName, setParentName] = useState('');
  const [authError, setAuthError] = useState('');

  // Step 2 child profile assignment
  const seatCount = Math.max(1, totals.totalSeatCount || 1);
  const [assignedChildren, setAssignedChildren] = useState([]);
  const [childError, setChildError] = useState('');

  // Step 3 payment & Razorpay sandbox state
  const hasAutoRenew = totals.hasTrialEligibleItems;
  const paymentMethods = getPaymentMethodsForCountry(cartState.countryCode, { hasAutoRenew });
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0]?.id || 'card');
  const [upiId, setUpiId] = useState('');
  const [simulateOutcome, setSimulateOutcome] = useState('success');
  const [payStage, setPayStage] = useState('idle'); // idle | creating | authorizing | failed | success
  const [payError, setPayError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (isAuthenticated && step === 1) {
      setStep(2);
    }
  }, [isAuthenticated, step]);

  useEffect(() => {
    const existing = user?.children || [];
    const next = Array.from({ length: seatCount }, (_, idx) => {
      const found = existing[idx];
      return {
        id: found?.id || `seat_${idx + 1}`,
        name: found?.name || (idx === 0 && user?.name ? `${user.name.split(' ')[0]}'s Learner` : ''),
        gradeCode: found?.gradeCode || 'Grade 6',
        linkCode: found?.linkCode || `INT-${4820 + idx}`,
      };
    });
    setAssignedChildren(next);
  }, [seatCount, user]);

  useEffect(() => {
    const available = getPaymentMethodsForCountry(cartState.countryCode, { hasAutoRenew });
    const currentValid = available.find((m) => m.id === paymentMethod && !m.disabled);
    if (!currentValid) {
      const firstEnabled = available.find((m) => !m.disabled);
      if (firstEnabled) setPaymentMethod(firstEnabled.id);
    }
  }, [cartState.countryCode, hasAutoRenew, paymentMethod]);

  if (totals.pricedItems.length === 0 && !receipt) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-12">
        <div className="i360-card rounded-3xl p-8 text-center">
          <h1 className="font-heading text-2xl font-extrabold text-[#0F172A]">
            No items ready for checkout
          </h1>
          <p className="mt-2 text-sm font-medium text-[#64748B]">
            Add a grade course, membership, or IntelliaPlay add-on to begin checkout.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/courses')}
              className="min-h-[48px] rounded-xl bg-[#2563EB] px-6 font-heading text-sm font-bold text-white"
            >
              Browse Courses
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (receipt) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-10">
        <div className="i360-card rounded-3xl border-[#BBF7D0] p-6 text-center sm:p-8 fade-in-up">
          <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-[#DCFCE7] text-4xl">
            🎉
          </div>
          <span className="mx-auto rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#16A34A]">
            {receipt.isTrial ? '3-Day Free Trial Activated' : 'Enrollment Confirmed'}
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold text-[#0F172A]">
            Welcome to <span className="text-[#6366F1]">Intellia360!</span>
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#64748B]">
            Order <span className="font-mono text-[#0F172A]">{receipt.orderId}</span> · Payment{' '}
            <span className="font-mono text-[#16A34A]">{receipt.paymentId}</span>
          </p>

          <div className="mt-5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-left text-sm">
            <div className="i360-eyebrow mb-2">Enrolled Programs & Child Seats</div>
            <ul className="space-y-1.5 font-bold text-[#0F172A]">
              {receipt.items.map((item) => (
                <li key={item.catalogId} className="flex justify-between">
                  <span>
                    {item.icon} {item.title} ({item.tier?.toUpperCase() || 'ADD-ON'})
                  </span>
                  <span>
                    {item.childSeats} seat{item.childSeats > 1 ? 's' : ''}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 border-t border-[#E2E8F0] pt-2 text-xs font-semibold text-[#64748B]">
              Assigned Learners:{' '}
              {receipt.childrenProfiles.map((c) => `${c.name} (${c.gradeCode})`).join(', ')}
            </div>
            <div className="mt-2 flex justify-between text-sm font-extrabold text-[#16A34A]">
              <span>Charged Today</span>
              <span>{formatMoney(receipt.dueToday, receipt.countryCode)}</span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/lesson')}
              className="min-h-[48px] rounded-xl bg-[#2563EB] px-6 font-heading text-sm font-bold text-white shadow-sm hover:bg-[#1D4ED8]"
            >
              🎡 Play Grade 6 Lesson Now
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="min-h-[48px] rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-6 font-heading text-sm font-bold text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleStep1Auth = (e) => {
    e.preventDefault();
    setAuthError('');
    const res = signIn({ email, password, name: parentName, role: 'parent' });
    if (!res.ok) {
      setAuthError(res.error);
      return;
    }
    setStep(2);
  };

  const handleStep2Continue = (e) => {
    e.preventDefault();
    setChildError('');
    if (assignedChildren.some((c) => !c.name.trim())) {
      setChildError('Please enter a name for every child seat before continuing.');
      return;
    }
    updateChildProfiles(assignedChildren);
    setStep(3);
  };

  const handleRazorpayCheckout = async () => {
    setPayError('');
    if (paymentMethod === 'upi' && upiId.trim() && !upiId.includes('@')) {
      setPayError('Please enter a valid UPI ID (e.g. name@okaxis) or leave blank for QR.');
      return;
    }

    try {
      setPayStage('creating');
      const order = await createRazorpayOrder({
        amount: totals.dueToday > 0 ? totals.dueToday : totals.totalAmount,
        currency: totals.country.currency,
        countryCode: cartState.countryCode,
        paymentMethod,
        isTrialVerification: totals.allTrialEligible,
        items: totals.pricedItems,
        user,
        childrenProfiles: assignedChildren,
      });

      setPayStage('authorizing');
      const payment = await confirmRazorpaySandboxPayment({
        order,
        simulateOutcome,
      });

      const orderRecord = {
        orderId: order.orderId,
        paymentId: payment.paymentId,
        countryCode: cartState.countryCode,
        paymentMethod,
        isTrial: totals.hasTrialEligibleItems,
        dueToday: totals.dueToday,
        totalAmount: totals.totalAmount,
        items: totals.pricedItems,
        childrenProfiles: assignedChildren,
        createdAt: new Date().toISOString(),
      };

      recordOrder(orderRecord);
      clearCart();
      setPayStage('success');
      setReceipt(orderRecord);
    } catch (err) {
      setPayStage('failed');
      setPayError(err.message || 'Payment failed. Please retry.');
    }
  };

  const countryCode = cartState.countryCode;

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-8 sm:px-6">
      {/* Stepper */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="i360-eyebrow">Razorpay Encrypted Checkout</p>
          <h1 className="mt-1 font-heading text-3xl font-extrabold text-[#0F172A]">
            Complete <span className="text-[#6366F1]">Enrollment</span>
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          {[
            { num: 1, label: 'Account' },
            { num: 2, label: 'Child Seats' },
            { num: 3, label: 'Payment' },
          ].map((s, idx) => (
            <React.Fragment key={s.num}>
              {idx > 0 && <span className="text-[#94A3B8]">→</span>}
              <button
                type="button"
                disabled={s.num > step || (s.num === 1 && isAuthenticated)}
                onClick={() => s.num < step && setStep(s.num)}
                className={`min-h-[40px] rounded-full px-3.5 transition ${
                  step === s.num
                    ? 'i360-pill-active shadow-sm'
                    : step > s.num
                    ? 'bg-[#DCFCE7] text-[#16A34A]'
                    : 'border border-[#E2E8F0] bg-[#FFFFFF] text-[#64748B]'
                }`}
              >
                {step > s.num ? '✓ ' : `${s.num}. `}
                {s.label}
              </button>
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Step Flow */}
        <div className="space-y-5 lg:col-span-2">
          {/* STEP 1: Account Check */}
          {step === 1 && (
            <section className="i360-card rounded-3xl p-6">
              <h2 className="font-heading text-2xl font-extrabold text-[#0F172A]">
                1. Sign In to Save Your Subscription
              </h2>
              <p className="mt-1 text-sm font-medium text-[#64748B]">
                Your guest cart items stay intact and merge automatically into your account.
              </p>

              <form onSubmit={handleStep1Auth} className="mt-4 space-y-3">
                <input
                  type="text"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder="Parent / Guardian Name"
                  className="min-h-[48px] w-full rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#0F172A] shadow-sm outline-none focus:border-[#2563EB]"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="min-h-[48px] w-full rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#0F172A] shadow-sm outline-none focus:border-[#2563EB]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (6+ characters)"
                  className="min-h-[48px] w-full rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#0F172A] shadow-sm outline-none focus:border-[#2563EB]"
                />
                {authError && (
                  <p role="alert" className="text-xs font-bold text-[#DC2626]">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  className="min-h-[48px] w-full rounded-xl bg-[#2563EB] px-6 font-heading text-sm font-bold text-white shadow-sm hover:bg-[#1D4ED8]"
                >
                  Continue & Merge Cart →
                </button>
              </form>
            </section>
          )}

          {/* STEP 2: Child Profile Assignment */}
          {step === 2 && (
            <section className="i360-card rounded-3xl p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-heading text-2xl font-extrabold text-[#0F172A]">
                    2. Assign Linked Child Profiles ({seatCount} seat{seatCount > 1 ? 's' : ''})
                  </h2>
                  <p className="text-xs font-semibold text-[#64748B]">
                    Signed in as {user?.email}
                  </p>
                </div>
              </div>

              <form onSubmit={handleStep2Continue} className="space-y-3">
                {assignedChildren.map((child, idx) => (
                  <div
                    key={child.id}
                    className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:grid-cols-3"
                  >
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                        Child #{idx + 1} Name (Link {child.linkCode})
                      </label>
                      <input
                        type="text"
                        required
                        value={child.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setAssignedChildren((prev) =>
                            prev.map((c, i) => (i === idx ? { ...c, name: val } : c))
                          );
                        }}
                        placeholder={`Child ${idx + 1} name`}
                        className="min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 text-sm font-semibold text-[#0F172A] outline-none focus:border-[#2563EB]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                        Grade
                      </label>
                      <select
                        value={child.gradeCode}
                        onChange={(e) => {
                          const val = e.target.value;
                          setAssignedChildren((prev) =>
                            prev.map((c, i) => (i === idx ? { ...c, gradeCode: val } : c))
                          );
                        }}
                        className="min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 text-sm font-semibold text-[#0F172A] outline-none focus:border-[#2563EB]"
                      >
                        {GRADE_COURSES.map((g) => (
                          <option key={g.id} value={g.gradeCode}>
                            {g.gradeCode}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}

                {childError && (
                  <p role="alert" className="text-xs font-bold text-[#DC2626]">
                    {childError}
                  </p>
                )}

                <button
                  type="submit"
                  className="min-h-[48px] w-full rounded-xl bg-[#2563EB] px-6 font-heading text-sm font-bold text-white shadow-sm hover:bg-[#1D4ED8]"
                >
                  Continue to Payment →
                </button>
              </form>
            </section>
          )}

          {/* STEP 3: Country & Razorpay Payment Method */}
          {step === 3 && (
            <section className="i360-card rounded-3xl p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading text-2xl font-extrabold text-[#0F172A]">
                  3. Country & Payment Method
                </h2>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-bold text-[#2563EB] underline"
                >
                  ← Edit Child Profiles
                </button>
              </div>

              <div className="mb-4">
                <label
                  htmlFor="checkout-country"
                  className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#64748B]"
                >
                  Country
                </label>
                <select
                  id="checkout-country"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="min-h-[48px] w-full rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 text-sm font-bold text-[#0F172A] shadow-sm outline-none focus:border-[#2563EB]"
                >
                  {Object.values(COUNTRIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.name} ({c.currency})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2.5">
                {paymentMethods.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={m.disabled}
                    onClick={() => setPaymentMethod(m.id)}
                    className={`flex min-h-[60px] w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                      m.disabled
                        ? 'cursor-not-allowed border-[#E2E8F0] bg-[#F8FAFC] opacity-45'
                        : paymentMethod === m.id
                        ? 'border-2 border-[#2563EB] bg-[#EFF6FF]'
                        : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">{m.icon}</span>
                      <div>
                        <div className="font-heading text-sm font-extrabold text-[#0F172A] sm:text-base">
                          {m.label}
                        </div>
                        <div className="text-xs font-medium text-[#64748B]">{m.note}</div>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[10px] font-bold text-[#2563EB]">
                      {m.badge}
                    </span>
                  </button>
                ))}
              </div>

              {paymentMethod === 'upi' && countryCode === 'IN' && (
                <div className="mt-3">
                  <label
                    htmlFor="upi-id-input"
                    className="mb-1 block text-xs font-bold text-[#334155]"
                  >
                    UPI ID (optional — or scan QR in Razorpay)
                  </label>
                  <input
                    id="upi-id-input"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis"
                    className="min-h-[48px] w-full rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#0F172A] shadow-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
              )}

              {/* Razorpay Sandbox Outcome Selector */}
              <div className="mt-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  Razorpay Sandbox Simulation Mode
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSimulateOutcome('success')}
                    className={`min-h-[42px] rounded-full text-xs font-bold transition ${
                      simulateOutcome === 'success'
                        ? 'bg-[#16A34A] text-white'
                        : 'border border-[#E2E8F0] bg-[#FFFFFF] text-[#334155]'
                    }`}
                  >
                    ✓ Simulate Approval
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimulateOutcome('failure')}
                    className={`min-h-[42px] rounded-full text-xs font-bold transition ${
                      simulateOutcome === 'failure'
                        ? 'bg-[#DC2626] text-white'
                        : 'border border-[#E2E8F0] bg-[#FFFFFF] text-[#334155]'
                    }`}
                  >
                    ✕ Simulate Declined
                  </button>
                </div>
              </div>

              {payError && (
                <div
                  role="alert"
                  className="mt-4 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-bold text-[#B91C1C]"
                >
                  ⚠️ {payError}
                </div>
              )}

              <button
                type="button"
                disabled={payStage === 'creating' || payStage === 'authorizing'}
                onClick={handleRazorpayCheckout}
                className="mt-5 min-h-[52px] w-full rounded-xl bg-[#2563EB] px-6 font-heading text-base font-bold text-white shadow-sm transition hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                {payStage === 'creating'
                  ? 'Creating Razorpay Order...'
                  : payStage === 'authorizing'
                  ? 'Authorizing Payment...'
                  : totals.allTrialEligible
                  ? `Start 3-Day Free Trial (${formatMoney(0, countryCode)} Today)`
                  : `Pay ${formatMoney(totals.dueToday, countryCode)} via Razorpay`}
              </button>
            </section>
          )}
        </div>

        {/* Right: Compact Order Summary */}
        <aside className="i360-card h-fit rounded-3xl p-5 lg:sticky lg:top-24">
          <h2 className="font-heading text-xl font-extrabold text-[#0F172A]">Order Summary</h2>
          <ul className="mt-3 space-y-2 border-b border-[#F1F5F9] pb-3 text-xs font-semibold">
            {totals.pricedItems.map((item) => (
              <li key={item.catalogId} className="flex justify-between gap-2 text-[#334155]">
                <span>
                  {item.icon} {item.title} ({item.childSeats} seat
                  {item.childSeats > 1 ? 's' : ''})
                </span>
                <span className="shrink-0 font-bold text-[#0F172A]">
                  {formatMoney(item.netBeforePromo, countryCode)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-3 space-y-1.5 text-xs font-semibold">
            {totals.totalSavings > 0 && (
              <div className="flex justify-between font-bold text-[#16A34A]">
                <span>Total Savings</span>
                <span>−{formatMoney(totals.totalSavings, countryCode)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#64748B]">
              <span>{totals.taxLabel}</span>
              <span className="text-[#0F172A]">{formatMoney(totals.taxAmount, countryCode)}</span>
            </div>
            <div className="flex justify-between border-t border-[#F1F5F9] pt-2 text-base font-extrabold text-[#0F172A]">
              <span>Plan Total</span>
              <span className="font-heading text-[#0F172A]">
                {formatMoney(totals.totalAmount, countryCode)}
              </span>
            </div>
            <div className="flex justify-between rounded-xl border border-[#BBF7D0] bg-[#DCFCE7]/70 px-3 py-2 text-xs font-extrabold text-[#16A34A]">
              <span>Due Today</span>
              <span>{formatMoney(totals.dueToday, countryCode)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
