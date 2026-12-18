import { PROMO_CODES, findCourseById } from '../data/catalog.js';

export const MAX_CHILD_SEATS = 4;
export const TRIAL_DAYS = 3;

export const COUNTRIES = {
  IN: {
    code: 'IN',
    name: 'India',
    flag: '🇮🇳',
    currency: 'INR',
    symbol: '₹',
    locale: 'en-IN',
    taxRate: 0.18,
    taxLabel: 'GST (18%)',
    supportsUpi: true,
    pricing: {
      plus: { monthly: 999, annual: 6999 },
      ultra: { monthly: 1499, annual: 10499 },
      intelliaPlayStandalone: { monthly: 399, annual: 2999 },
      intelliaPlayBundled: { monthly: 299, annual: 2199 },
    },
  },
  US: {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    currency: 'USD',
    symbol: '$',
    locale: 'en-US',
    taxRate: 0,
    taxLabel: 'Estimated Tax (0%)',
    supportsUpi: false,
    pricing: {
      plus: { monthly: 19, annual: 149 },
      ultra: { monthly: 29, annual: 229 },
      intelliaPlayStandalone: { monthly: 8, annual: 59 },
      intelliaPlayBundled: { monthly: 6, annual: 44 },
    },
  },
  SG: {
    code: 'SG',
    name: 'Singapore',
    flag: '🇸🇬',
    currency: 'SGD',
    symbol: 'S$',
    locale: 'en-SG',
    taxRate: 0.09,
    taxLabel: 'GST (9%)',
    supportsUpi: false,
    pricing: {
      plus: { monthly: 24, annual: 189 },
      ultra: { monthly: 36, annual: 279 },
      intelliaPlayStandalone: { monthly: 10, annual: 75 },
      intelliaPlayBundled: { monthly: 7, annual: 55 },
    },
  },
  GB: {
    code: 'GB',
    name: 'United Kingdom',
    flag: '🇬🇧',
    currency: 'GBP',
    symbol: '£',
    locale: 'en-GB',
    taxRate: 0.2,
    taxLabel: 'VAT (20%)',
    supportsUpi: false,
    pricing: {
      plus: { monthly: 15, annual: 119 },
      ultra: { monthly: 24, annual: 189 },
      intelliaPlayStandalone: { monthly: 7, annual: 49 },
      intelliaPlayBundled: { monthly: 5, annual: 36 },
    },
  },
  AE: {
    code: 'AE',
    name: 'United Arab Emirates',
    flag: '🇦🇪',
    currency: 'AED',
    symbol: 'AED ',
    locale: 'en-AE',
    taxRate: 0.05,
    taxLabel: 'VAT (5%)',
    supportsUpi: false,
    pricing: {
      plus: { monthly: 69, annual: 549 },
      ultra: { monthly: 109, annual: 849 },
      intelliaPlayStandalone: { monthly: 29, annual: 219 },
      intelliaPlayBundled: { monthly: 21, annual: 159 },
    },
  },
  OTHER: {
    code: 'OTHER',
    name: 'Global (USD)',
    flag: '🌍',
    currency: 'USD',
    symbol: '$',
    locale: 'en-US',
    taxRate: 0,
    taxLabel: 'Local Taxes (0%)',
    supportsUpi: false,
    pricing: {
      plus: { monthly: 19, annual: 149 },
      ultra: { monthly: 29, annual: 229 },
      intelliaPlayStandalone: { monthly: 8, annual: 59 },
      intelliaPlayBundled: { monthly: 6, annual: 44 },
    },
  },
};

/**
 * Family seat discount rates for up to 4 children:
 * Child 1: full price (0% off)
 * Child 2: 20% off
 * Child 3: 30% off
 * Child 4: 40% off
 */
export const FAMILY_DISCOUNT_RATES = [0, 0.2, 0.3, 0.4];

export function getCountryConfig(countryCode) {
  return COUNTRIES[countryCode] || COUNTRIES.OTHER;
}

export function clampChildSeats(seats) {
  const parsed = Number(seats);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(MAX_CHILD_SEATS, Math.floor(parsed));
}

export function roundMoney(amount) {
  return Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
}

export function formatMoney(amount, countryCode = 'IN') {
  const country = getCountryConfig(countryCode);
  const value = roundMoney(amount || 0);
  try {
    return new Intl.NumberFormat(country.locale, {
      style: 'currency',
      currency: country.currency,
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${country.symbol}${value}`;
  }
}

/**
 * Computes seat-by-seat pricing & family discount for a given unit price and 1..4 seats.
 */
export function computeFamilySeatBreakdown(unitPrice, childSeats = 1) {
  const seats = clampChildSeats(childSeats);
  const unit = Math.max(0, Number(unitPrice) || 0);
  const grossSeatsTotal = roundMoney(unit * seats);

  let discountedSeatsTotal = 0;
  const seatDetails = [];

  for (let i = 0; i < seats; i++) {
    const discountRate = FAMILY_DISCOUNT_RATES[i] || 0;
    const seatPrice = roundMoney(unit * (1 - discountRate));
    discountedSeatsTotal = roundMoney(discountedSeatsTotal + seatPrice);
    seatDetails.push({
      seatNumber: i + 1,
      discountPercent: Math.round(discountRate * 100),
      price: seatPrice,
    });
  }

  const familySavings = roundMoney(grossSeatsTotal - discountedSeatsTotal);
  const effectiveDiscountPercent =
    grossSeatsTotal > 0 ? Math.round((familySavings / grossSeatsTotal) * 100) : 0;

  return {
    seats,
    unitPrice: unit,
    grossSeatsTotal,
    discountedSeatsTotal,
    familySavings,
    effectiveDiscountPercent,
    seatDetails,
  };
}

/**
 * 3-day free trial applies to Auto-Renew subscriptions (card or UPI Autopay verification).
 * Pay Once plans start immediately without recurring mandate.
 */
export function isItemTrialEligible(item) {
  if (!item) return false;
  return item.billingMode !== 'pay_once';
}

export function getUnitPrices(item, countryCode) {
  const country = getCountryConfig(countryCode);
  const tier = item.tier === 'ultra' ? 'ultra' : 'plus';
  const cycle = item.billingCycle === 'annual' ? 'annual' : 'monthly';
  const catalogEntry = findCourseById(item.catalogId || item.id);

  if (item.kind === 'addon' || item.catalogId === 'intellia-play') {
    return {
      baseUnitPrice: country.pricing.intelliaPlayStandalone[cycle],
      addonUnitPrice: 0,
      addonStandalonePrice: 0,
    };
  }

  const multiplier = catalogEntry && catalogEntry.bundleMultiplier ? catalogEntry.bundleMultiplier : 1;
  const baseUnitPrice = roundMoney(country.pricing[tier][cycle] * multiplier);
  const addonStandalonePrice = country.pricing.intelliaPlayStandalone[cycle];
  const addonBundledPrice = country.pricing.intelliaPlayBundled[cycle];

  return {
    baseUnitPrice,
    addonUnitPrice: item.includeIntelliaPlay ? addonBundledPrice : 0,
    addonStandalonePrice: item.includeIntelliaPlay ? addonStandalonePrice : 0,
  };
}

export function priceLineItem(item, countryCode = 'IN') {
  const seats = clampChildSeats(item.childSeats);
  const { baseUnitPrice, addonUnitPrice, addonStandalonePrice } = getUnitPrices(item, countryCode);

  const planBreakdown = computeFamilySeatBreakdown(baseUnitPrice, seats);
  const addonBreakdown = item.includeIntelliaPlay && item.kind !== 'addon'
    ? computeFamilySeatBreakdown(addonUnitPrice, seats)
    : { grossSeatsTotal: 0, discountedSeatsTotal: 0, familySavings: 0 };

  const addonStandaloneBreakdown = item.includeIntelliaPlay && item.kind !== 'addon'
    ? computeFamilySeatBreakdown(addonStandalonePrice, seats)
    : { discountedSeatsTotal: 0 };

  const bundleSavings =
    item.includeIntelliaPlay && item.kind !== 'addon'
      ? roundMoney(
          Math.max(0, addonStandaloneBreakdown.discountedSeatsTotal - addonBreakdown.discountedSeatsTotal)
        )
      : 0;

  const grossBeforeDiscounts = roundMoney(
    planBreakdown.grossSeatsTotal +
      (item.includeIntelliaPlay && item.kind !== 'addon' ? addonStandaloneBreakdown.discountedSeatsTotal : 0)
  );

  const totalFamilySavings = roundMoney(planBreakdown.familySavings + addonBreakdown.familySavings);
  const netBeforePromo = roundMoney(
    planBreakdown.discountedSeatsTotal + addonBreakdown.discountedSeatsTotal
  );

  const addonPortion =
    item.kind === 'addon'
      ? planBreakdown.discountedSeatsTotal
      : addonBreakdown.discountedSeatsTotal;

  const trialEligible = isItemTrialEligible(item);

  return {
    ...item,
    childSeats: seats,
    unitPrice: baseUnitPrice,
    addonUnitPrice,
    grossBeforeDiscounts,
    familySavings: totalFamilySavings,
    bundleSavings,
    netBeforePromo,
    addonPortion,
    trialEligible,
    seatDetails: planBreakdown.seatDetails,
  };
}

export function validatePromoCode(rawCode, { pricedItems = [], subtotalAfterDiscounts = 0, totalSeatCount = 0 } = {}) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return { valid: false, code: '', discountAmount: 0, label: '', error: '' };
  }

  if (!pricedItems.length || subtotalAfterDiscounts <= 0) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      label: '',
      error: 'Add a course or membership before applying a promo code.',
    };
  }

  const rule = PROMO_CODES[code];
  if (!rule) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      label: '',
      error: `Promo code "${code}" is invalid or expired.`,
    };
  }

  if (rule.type === 'percent') {
    const discountAmount = roundMoney((subtotalAfterDiscounts * rule.value) / 100);
    return { valid: true, code, discountAmount, label: rule.label, error: '' };
  }

  if (rule.type === 'percent_family') {
    if (totalSeatCount < (rule.minSeats || 2)) {
      return {
        valid: false,
        code,
        discountAmount: 0,
        label: '',
        error: 'FAMILY10 requires at least 2 child seats in your order.',
      };
    }
    const discountAmount = roundMoney((subtotalAfterDiscounts * rule.value) / 100);
    return { valid: true, code, discountAmount, label: rule.label, error: '' };
  }

  if (rule.type === 'percent_annual') {
    const annualSubtotal = pricedItems
      .filter((i) => i.billingCycle === 'annual')
      .reduce((sum, i) => sum + i.netBeforePromo, 0);

    if (annualSubtotal <= 0) {
      return {
        valid: false,
        code,
        discountAmount: 0,
        label: '',
        error: 'SAVE15 applies only to Annual billing plans.',
      };
    }
    const discountAmount = roundMoney((annualSubtotal * rule.value) / 100);
    return { valid: true, code, discountAmount, label: rule.label, error: '' };
  }

  if (rule.type === 'addon_waiver') {
    const addonTotal = pricedItems.reduce((sum, i) => sum + (i.addonPortion || 0), 0);
    if (addonTotal <= 0) {
      return {
        valid: false,
        code,
        discountAmount: 0,
        label: '',
        error: 'PLAYFREE requires IntelliaPlay (standalone or bundled) in your cart.',
      };
    }
    return { valid: true, code, discountAmount: roundMoney(addonTotal), label: rule.label, error: '' };
  }

  return { valid: false, code, discountAmount: 0, label: '', error: 'Unsupported promo code.' };
}

export function calculateCartTotals({ items = [], countryCode = 'IN', promoCode = '' } = {}) {
  const country = getCountryConfig(countryCode);
  const pricedItems = items.map((item) => priceLineItem(item, country.code));

  const subtotalGross = roundMoney(
    pricedItems.reduce((sum, i) => sum + i.grossBeforeDiscounts, 0)
  );
  const familySavings = roundMoney(
    pricedItems.reduce((sum, i) => sum + i.familySavings, 0)
  );
  const bundleSavings = roundMoney(
    pricedItems.reduce((sum, i) => sum + i.bundleSavings, 0)
  );
  const subtotalAfterDiscounts = roundMoney(
    pricedItems.reduce((sum, i) => sum + i.netBeforePromo, 0)
  );

  const totalSeatCount = pricedItems.reduce((max, i) => Math.max(max, i.childSeats), 0);

  const promoResult = validatePromoCode(promoCode, {
    pricedItems,
    subtotalAfterDiscounts,
    totalSeatCount,
  });

  const promoDiscount = promoResult.valid
    ? Math.min(subtotalAfterDiscounts, promoResult.discountAmount)
    : 0;

  const taxableAmount = roundMoney(Math.max(0, subtotalAfterDiscounts - promoDiscount));
  const taxAmount = roundMoney(taxableAmount * country.taxRate);
  const totalAmount = roundMoney(taxableAmount + taxAmount);

  const hasTrialEligibleItems = pricedItems.some((i) => i.trialEligible);
  const allTrialEligible = pricedItems.length > 0 && pricedItems.every((i) => i.trialEligible);

  const nonTrialNet = pricedItems
    .filter((i) => !i.trialEligible)
    .reduce((sum, i) => sum + i.netBeforePromo, 0);

  let dueToday = totalAmount;
  if (pricedItems.length === 0) {
    dueToday = 0;
  } else if (allTrialEligible) {
    dueToday = 0;
  } else if (hasTrialEligibleItems && subtotalAfterDiscounts > 0) {
    const nonTrialShare = nonTrialNet / subtotalAfterDiscounts;
    dueToday = roundMoney(totalAmount * nonTrialShare);
  }

  return {
    country,
    pricedItems,
    totalItemCount: pricedItems.length,
    totalSeatCount,
    subtotalGross,
    familySavings,
    bundleSavings,
    promoDiscount,
    promoResult,
    subtotalAfterDiscounts,
    taxableAmount,
    taxRate: country.taxRate,
    taxLabel: country.taxLabel,
    taxAmount,
    totalAmount,
    dueToday,
    hasTrialEligibleItems,
    allTrialEligible,
    totalSavings: roundMoney(familySavings + bundleSavings + promoDiscount),
  };
}

export function getPaymentMethodsForCountry(countryCode, { hasAutoRenew = true } = {}) {
  if (countryCode === 'IN') {
    return [
      {
        id: 'upi',
        label: hasAutoRenew ? 'UPI Autopay (GPay, PhonePe, Paytm)' : 'UPI Instant (GPay, PhonePe, Paytm)',
        badge: 'Recommended in India',
        icon: '📱',
        note: hasAutoRenew
          ? '₹0 charged for 3 days (mandate verification only). Cancel anytime.'
          : 'Instant zero-fee UPI QR or UPI ID payment.',
      },
      {
        id: 'card',
        label: 'Credit / Debit Card (Visa, Mastercard, RuPay)',
        badge: '3D Secure',
        icon: '💳',
        note: 'Supports recurring mandates and one-time card payments.',
      },
      {
        id: 'netbanking',
        label: 'NetBanking & Wallets',
        badge: hasAutoRenew ? 'Pay Once only' : 'All Major Banks',
        icon: '🏦',
        disabled: hasAutoRenew,
        note: hasAutoRenew
          ? 'Switch billing mode to Pay Once to use NetBanking.'
          : 'HDFC, ICICI, SBI, Axis & 50+ Indian banks.',
      },
    ];
  }

  const methods = [
    {
      id: 'card',
      label: 'Credit / Debit Card (Visa, Mastercard, Amex)',
      badge: 'Instant',
      icon: '💳',
      note: hasAutoRenew
        ? 'No charge today during your 3-day free trial.'
        : 'Encrypted payment via Razorpay Global.',
    },
    {
      id: 'wallet',
      label: 'Apple Pay / Google Pay',
      badge: '1-Tap Express',
      icon: '📲',
      note: 'Fast biometric checkout on supported devices.',
    },
  ];

  if (countryCode === 'SG') {
    methods.push({
      id: 'paynow',
      label: 'PayNow QR (Singapore)',
      badge: hasAutoRenew ? 'Pay Once only' : 'Local QR',
      icon: '🇸🇬',
      disabled: hasAutoRenew,
      note: hasAutoRenew
        ? 'Switch to Pay Once to pay via PayNow QR.'
        : 'Scan PayNow QR with your Singapore banking app.',
    });
  }

  return methods;
}
