import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  computeFamilySeatBreakdown,
  formatMoney,
  validatePromoCode,
} from '../src/utils/pricing.js';
import {
  CART_SCHEMA_VERSION,
  createEmptyCartState,
  loadCartFromStorage,
  mergeGuestCartIntoUserCart,
  saveCartToStorage,
  upsertCartItem,
} from '../src/utils/cartStorage.js';

test('empty cart returns zero totals and no trial eligibility', () => {
  const result = calculateCartTotals({ items: [], countryCode: 'IN', promoCode: '' });
  assert.equal(result.totalItemCount, 0);
  assert.equal(result.subtotalGross, 0);
  assert.equal(result.familySavings, 0);
  assert.equal(result.taxAmount, 0);
  assert.equal(result.totalAmount, 0);
  assert.equal(result.dueToday, 0);
  assert.equal(result.hasTrialEligibleItems, false);
  assert.equal(result.allTrialEligible, false);
});

test('single course in India applies 18% GST and 3-day free trial when auto_renew', () => {
  const result = calculateCartTotals({
    items: [
      {
        id: 'grade-6',
        catalogId: 'grade-6',
        kind: 'course',
        title: 'Grade 6 Mastery',
        tier: 'plus',
        billingCycle: 'monthly',
        billingMode: 'auto_renew',
        childSeats: 1,
        includeIntelliaPlay: false,
      },
    ],
    countryCode: 'IN',
  });

  assert.equal(result.subtotalGross, 999);
  assert.equal(result.familySavings, 0);
  assert.equal(result.taxRate, 0.18);
  assert.equal(result.taxAmount, 179.82);
  assert.equal(result.totalAmount, 1178.82);
  assert.equal(result.allTrialEligible, true);
  assert.equal(result.dueToday, 0);
});

test('pay_once billing mode is not trial eligible and charges full total today in USD', () => {
  const result = calculateCartTotals({
    items: [
      {
        id: 'grade-6',
        catalogId: 'grade-6',
        kind: 'course',
        title: 'Grade 6 Mastery',
        tier: 'ultra',
        billingCycle: 'annual',
        billingMode: 'pay_once',
        childSeats: 1,
        includeIntelliaPlay: false,
      },
    ],
    countryCode: 'US',
  });

  assert.equal(result.subtotalGross, 229);
  assert.equal(result.taxAmount, 0);
  assert.equal(result.totalAmount, 229);
  assert.equal(result.allTrialEligible, false);
  assert.equal(result.dueToday, 229);
});

test('family discount scales for up to 4 children (0%, 20%, 30%, 40%) and clamps above 4', () => {
  const twoKids = computeFamilySeatBreakdown(1000, 2);
  assert.equal(twoKids.grossSeatsTotal, 2000);
  assert.equal(twoKids.discountedSeatsTotal, 1800);
  assert.equal(twoKids.familySavings, 200);

  const fourKids = computeFamilySeatBreakdown(1000, 4);
  assert.equal(fourKids.grossSeatsTotal, 4000);
  assert.equal(fourKids.discountedSeatsTotal, 3100);
  assert.equal(fourKids.familySavings, 900);

  const clamped = computeFamilySeatBreakdown(1000, 9);
  assert.equal(clamped.seats, 4);
  assert.equal(clamped.discountedSeatsTotal, 3100);
});

test('bundled IntelliaPlay applies bundle savings and PLAYFREE waives addon portion', () => {
  const withoutPromo = calculateCartTotals({
    items: [
      {
        id: 'grade-6',
        catalogId: 'grade-6',
        kind: 'course',
        title: 'Grade 6 Mastery',
        tier: 'plus',
        billingCycle: 'monthly',
        billingMode: 'auto_renew',
        childSeats: 2,
        includeIntelliaPlay: true,
      },
    ],
    countryCode: 'IN',
  });

  // Plan: 999 * 1.8 = 1798.20; Bundled IntelliaPlay: 299 * 1.8 = 538.20
  // Standalone IntelliaPlay for 2 seats: 399 * 1.8 = 718.20 -> bundleSavings = 180
  assert.equal(withoutPromo.bundleSavings, 180);
  assert.equal(withoutPromo.subtotalAfterDiscounts, 2336.4);

  const withPlayFree = calculateCartTotals({
    items: [
      {
        id: 'grade-6',
        catalogId: 'grade-6',
        kind: 'course',
        title: 'Grade 6 Mastery',
        tier: 'plus',
        billingCycle: 'monthly',
        billingMode: 'auto_renew',
        childSeats: 2,
        includeIntelliaPlay: true,
      },
    ],
    countryCode: 'IN',
    promoCode: 'playfree',
  });

  assert.equal(withPlayFree.promoResult.valid, true);
  assert.equal(withPlayFree.promoDiscount, 538.2);
  assert.equal(withPlayFree.taxableAmount, 1798.2);
});

test('promo validation enforces seat count, annual requirement, and rejects invalid codes', () => {
  const singleSeatAnnual = calculateCartTotals({
    items: [
      {
        id: 'grade-4',
        catalogId: 'grade-4',
        kind: 'course',
        tier: 'plus',
        billingCycle: 'monthly',
        billingMode: 'auto_renew',
        childSeats: 1,
      },
    ],
    countryCode: 'US',
    promoCode: 'FAMILY10',
  });
  assert.equal(singleSeatAnnual.promoResult.valid, false);
  assert.match(singleSeatAnnual.promoResult.error, /at least 2 child seats/i);

  const save15OnMonthly = validatePromoCode('SAVE15', {
    pricedItems: [{ billingCycle: 'monthly', netBeforePromo: 19 }],
    subtotalAfterDiscounts: 19,
    totalSeatCount: 1,
  });
  assert.equal(save15OnMonthly.valid, false);
  assert.match(save15OnMonthly.error, /Annual billing/i);

  const welcomeOnEmpty = validatePromoCode('WELCOME20', {
    pricedItems: [],
    subtotalAfterDiscounts: 0,
    totalSeatCount: 0,
  });
  assert.equal(welcomeOnEmpty.valid, false);

  const unknown = validatePromoCode('NOTAREALCODE', {
    pricedItems: [{ billingCycle: 'annual', netBeforePromo: 149 }],
    subtotalAfterDiscounts: 149,
    totalSeatCount: 1,
  });
  assert.equal(unknown.valid, false);
  assert.match(unknown.error, /invalid/i);
});

test('upsertCartItem prevents duplicate grade entries and updates existing item', () => {
  const first = upsertCartItem([], {
    catalogId: 'grade-6',
    kind: 'course',
    title: 'Grade 6',
    tier: 'plus',
    billingCycle: 'monthly',
    childSeats: 1,
  });
  assert.equal(first.action, 'added');
  assert.equal(first.items.length, 1);

  const second = upsertCartItem(
    first.items,
    {
      catalogId: 'grade-6',
      kind: 'course',
      title: 'Grade 6',
      tier: 'ultra',
      billingCycle: 'annual',
      childSeats: 2,
      includeIntelliaPlay: true,
    },
    { incrementSeatsIfExists: false }
  );
  assert.equal(second.action, 'updated');
  assert.equal(second.items.length, 1);
  assert.equal(second.items[0].tier, 'ultra');
  assert.equal(second.items[0].childSeats, 2);
  assert.equal(second.items[0].includeIntelliaPlay, true);
});

test('mergeGuestCartIntoUserCart merges guest items without duplicates and keeps higher seats', () => {
  const guest = {
    schemaVersion: CART_SCHEMA_VERSION,
    countryCode: 'IN',
    promoCode: 'WELCOME20',
    items: [
      { catalogId: 'grade-6', kind: 'course', title: 'Grade 6', tier: 'plus', childSeats: 3 },
      { catalogId: 'intellia-play', kind: 'addon', title: 'IntelliaPlay', childSeats: 2 },
    ],
    savedForLater: [],
  };

  const user = {
    schemaVersion: CART_SCHEMA_VERSION,
    countryCode: 'US',
    promoCode: '',
    items: [
      { catalogId: 'grade-6', kind: 'course', title: 'Grade 6', tier: 'ultra', childSeats: 1 },
    ],
    savedForLater: [],
  };

  const { mergedState, mergedCount } = mergeGuestCartIntoUserCart(guest, user);
  assert.equal(mergedCount, 2);
  assert.equal(mergedState.items.length, 2);
  assert.equal(mergedState.promoCode, 'WELCOME20');

  const mergedGrade6 = mergedState.items.find((i) => i.catalogId === 'grade-6');
  assert.equal(mergedGrade6.tier, 'ultra');
  assert.equal(mergedGrade6.childSeats, 3);
});

test('storage helpers handle corrupted JSON gracefully inside try/catch', () => {
  const mockStorage = new Map();
  const fakeLocalStorage = {
    getItem: (k) => (mockStorage.has(k) ? mockStorage.get(k) : null),
    setItem: (k, v) => mockStorage.set(k, v),
  };

  fakeLocalStorage.setItem('bad_key', '{not-valid-json');
  const recovered = loadCartFromStorage('bad_key', fakeLocalStorage);
  assert.equal(recovered.state.items.length, 0);
  assert.ok(recovered.error);

  const initial = createEmptyCartState('SG');
  initial.items.push({
    id: 'grade-1',
    catalogId: 'grade-1',
    kind: 'course',
    title: 'Grade 1',
    tier: 'plus',
    billingCycle: 'monthly',
    billingMode: 'auto_renew',
    childSeats: 1,
  });
  const saved = saveCartToStorage('good_key', initial, fakeLocalStorage);
  assert.equal(saved.ok, true);

  const reloaded = loadCartFromStorage('good_key', fakeLocalStorage);
  assert.equal(reloaded.error, null);
  assert.equal(reloaded.state.countryCode, 'SG');
  assert.equal(reloaded.state.items.length, 1);
  assert.match(formatMoney(149, 'US'), /\$149/);
});
