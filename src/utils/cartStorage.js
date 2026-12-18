import { clampChildSeats } from './pricing.js';

export const CART_SCHEMA_VERSION = 1;
export const GUEST_CART_KEY = 'intellia360_cart_guest_v1';

export function getUserCartKey(userId) {
  return `intellia360_cart_user_${userId}_v1`;
}

export function createEmptyCartState(countryCode = 'IN') {
  return {
    schemaVersion: CART_SCHEMA_VERSION,
    countryCode,
    promoCode: '',
    items: [],
    savedForLater: [],
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Normalizes any cart item into a consistent, safe shape.
 */
export function normalizeCartItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const catalogId = String(raw.catalogId || raw.id || '').trim();
  if (!catalogId) return null;

  const kind =
    raw.kind === 'addon' || catalogId === 'intellia-play'
      ? 'addon'
      : raw.kind === 'bundle' || catalogId.startsWith('bundle-')
      ? 'bundle'
      : 'course';

  return {
    id: String(raw.id || catalogId),
    catalogId,
    kind,
    title: String(raw.title || catalogId),
    gradeCode: raw.gradeCode ? String(raw.gradeCode) : '',
    tier: raw.tier === 'ultra' ? 'ultra' : 'plus',
    billingCycle: raw.billingCycle === 'annual' ? 'annual' : 'monthly',
    billingMode: raw.billingMode === 'pay_once' ? 'pay_once' : 'auto_renew',
    childSeats: clampChildSeats(raw.childSeats || 1),
    includeIntelliaPlay: kind === 'addon' ? false : Boolean(raw.includeIntelliaPlay),
    icon: raw.icon ? String(raw.icon) : '📘',
  };
}

export function sanitizeCartState(raw, fallbackCountry = 'IN') {
  if (!raw || typeof raw !== 'object') {
    return createEmptyCartState(fallbackCountry);
  }
  const items = Array.isArray(raw.items)
    ? raw.items.map(normalizeCartItem).filter(Boolean)
    : [];
  const savedForLater = Array.isArray(raw.savedForLater)
    ? raw.savedForLater.map(normalizeCartItem).filter(Boolean)
    : [];

  return {
    schemaVersion: CART_SCHEMA_VERSION,
    countryCode: typeof raw.countryCode === 'string' && raw.countryCode ? raw.countryCode : fallbackCountry,
    promoCode: typeof raw.promoCode === 'string' ? raw.promoCode.trim().toUpperCase() : '',
    items: deduplicateItems(items),
    savedForLater: deduplicateItems(savedForLater),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}

function deduplicateItems(items) {
  const byCatalog = new Map();
  for (const item of items) {
    byCatalog.set(item.catalogId, item);
  }
  return Array.from(byCatalog.values());
}

/**
 * Adds or updates a catalog item in the cart without duplicate grade/addon conflicts.
 * If the catalogId already exists, updates its configuration and optionally increments or sets childSeats.
 */
export function upsertCartItem(items, incomingRaw, { incrementSeatsIfExists = false } = {}) {
  const incoming = normalizeCartItem(incomingRaw);
  if (!incoming) return { items, action: 'ignored', item: null };

  const existingIdx = items.findIndex((i) => i.catalogId === incoming.catalogId);
  if (existingIdx === -1) {
    return {
      items: [...items, incoming],
      action: 'added',
      item: incoming,
    };
  }

  const existing = items[existingIdx];
  const nextSeats = incrementSeatsIfExists
    ? clampChildSeats(existing.childSeats + 1)
    : clampChildSeats(incoming.childSeats || existing.childSeats);

  const updated = {
    ...existing,
    ...incoming,
    childSeats: nextSeats,
    includeIntelliaPlay: Boolean(incoming.includeIntelliaPlay || existing.includeIntelliaPlay),
  };

  const nextItems = [...items];
  nextItems[existingIdx] = updated;

  return {
    items: nextItems,
    action: 'updated',
    item: updated,
  };
}

/**
 * Merges a guest cart into an authenticated user's cart after login.
 * Prevents duplicate grade/addon entries by keeping higher seat counts and latest selections.
 */
export function mergeGuestCartIntoUserCart(guestState, userState) {
  const guest = sanitizeCartState(guestState);
  const user = sanitizeCartState(userState, guest.countryCode || 'IN');

  if (guest.items.length === 0 && guest.savedForLater.length === 0 && !guest.promoCode) {
    return { mergedState: user, mergedCount: 0 };
  }

  let nextItems = [...user.items];
  let mergedCount = 0;

  for (const guestItem of guest.items) {
    const existingIdx = nextItems.findIndex((u) => u.catalogId === guestItem.catalogId);
    if (existingIdx === -1) {
      nextItems.push(guestItem);
      mergedCount++;
    } else {
      const existing = nextItems[existingIdx];
      nextItems[existingIdx] = {
        ...existing,
        tier: guestItem.tier === 'ultra' || existing.tier === 'ultra' ? 'ultra' : 'plus',
        billingCycle:
          guestItem.billingCycle === 'annual' || existing.billingCycle === 'annual'
            ? 'annual'
            : 'monthly',
        childSeats: clampChildSeats(Math.max(existing.childSeats, guestItem.childSeats)),
        includeIntelliaPlay: Boolean(existing.includeIntelliaPlay || guestItem.includeIntelliaPlay),
      };
      mergedCount++;
    }
  }

  const savedMap = new Map();
  for (const s of [...user.savedForLater, ...guest.savedForLater]) {
    if (!nextItems.some((i) => i.catalogId === s.catalogId)) {
      savedMap.set(s.catalogId, s);
    }
  }

  const mergedState = {
    schemaVersion: CART_SCHEMA_VERSION,
    countryCode: guest.items.length > 0 ? guest.countryCode : user.countryCode,
    promoCode: user.promoCode || guest.promoCode || '',
    items: nextItems,
    savedForLater: Array.from(savedMap.values()),
    updatedAt: new Date().toISOString(),
  };

  return { mergedState, mergedCount };
}

export function loadCartFromStorage(storageKey, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) {
    return { state: createEmptyCartState(), error: null };
  }
  try {
    const raw = storage.getItem(storageKey);
    if (!raw) {
      return { state: createEmptyCartState(), error: null };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { state: createEmptyCartState(), error: null };
    }
    return { state: sanitizeCartState(parsed), error: null };
  } catch (err) {
    return {
      state: createEmptyCartState(),
      error: 'Could not read saved cart data. Resetting cleanly.',
    };
  }
}

export function saveCartToStorage(storageKey, state, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) return { ok: true, error: null };
  try {
    const payload = JSON.stringify({
      ...sanitizeCartState(state),
      updatedAt: new Date().toISOString(),
    });
    storage.setItem(storageKey, payload);
    return { ok: true, error: null };
  } catch (err) {
    return {
      ok: false,
      error: 'Storage quota or privacy mode prevented saving your cart locally.',
    };
  }
}
