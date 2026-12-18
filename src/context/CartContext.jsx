import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth } from './AuthContext.jsx';
import { calculateCartTotals, clampChildSeats } from '../utils/pricing.js';
import {
  GUEST_CART_KEY,
  createEmptyCartState,
  getUserCartKey,
  loadCartFromStorage,
  mergeGuestCartIntoUserCart,
  saveCartToStorage,
  upsertCartItem,
} from '../utils/cartStorage.js';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const activeKey = user ? getUserCartKey(user.id) : GUEST_CART_KEY;
  const prevUserIdRef = useRef(user?.id || null);

  const [cartState, setCartState] = useState(() => {
    const initial = loadCartFromStorage(activeKey);
    return initial.state;
  });
  const [storageError, setStorageError] = useState(() => {
    const initial = loadCartFromStorage(activeKey);
    return initial.error;
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [lastRemoved, setLastRemoved] = useState(null);
  const toastTimerRef = useRef(null);
  const lastTriggerRef = useRef(null);

  const showToast = useCallback((message, { type = 'info', canUndo = false } = {}) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, type, canUndo });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      setLastRemoved(null);
    }, 6000);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  // Guest-to-Login Cart Merge & account switch handling
  useEffect(() => {
    const prevUserId = prevUserIdRef.current;
    const nextUserId = user?.id || null;
    if (prevUserId === nextUserId) return;

    prevUserIdRef.current = nextUserId;

    if (nextUserId) {
      const userKey = getUserCartKey(nextUserId);
      const guestLoaded = loadCartFromStorage(GUEST_CART_KEY);
      const userLoaded = loadCartFromStorage(userKey);

      const { mergedState, mergedCount } = mergeGuestCartIntoUserCart(
        guestLoaded.state,
        userLoaded.state
      );

      saveCartToStorage(userKey, mergedState);
      if (guestLoaded.state.items.length > 0 || guestLoaded.state.savedForLater.length > 0) {
        saveCartToStorage(GUEST_CART_KEY, createEmptyCartState(mergedState.countryCode));
      }

      setCartState(mergedState);
      setStorageError(userLoaded.error || guestLoaded.error);

      if (mergedCount > 0) {
        showToast(
          `Merged ${mergedCount} guest cart item${mergedCount > 1 ? 's' : ''} into your account!`,
          { type: 'success' }
        );
      }
    } else {
      const guestLoaded = loadCartFromStorage(GUEST_CART_KEY);
      setCartState(guestLoaded.state);
      setStorageError(guestLoaded.error);
    }
  }, [user, showToast]);

  // Persist changes to active storage key
  useEffect(() => {
    const result = saveCartToStorage(activeKey, cartState);
    if (!result.ok) {
      setStorageError(result.error);
    }
  }, [activeKey, cartState]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const addItem = useCallback(
    (incoming, { openDrawerOnAdd = false, incrementSeatsIfExists = false } = {}) => {
      let actionResult = 'added';
      setCartState((prev) => {
        const res = upsertCartItem(prev.items, incoming, { incrementSeatsIfExists });
        actionResult = res.action;
        const filteredSaved = prev.savedForLater.filter(
          (s) => s.catalogId !== (res.item?.catalogId || '')
        );
        return {
          ...prev,
          items: res.items,
          savedForLater: filteredSaved,
        };
      });

      if (actionResult === 'updated') {
        showToast(`Updated "${incoming.title}" configuration in your cart.`, { type: 'info' });
      } else {
        showToast(`Added "${incoming.title}" to your cart!`, { type: 'success' });
      }

      if (openDrawerOnAdd) {
        setIsDrawerOpen(true);
      }
    },
    [showToast]
  );

  const updateItem = useCallback((catalogId, patch) => {
    setCartState((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.catalogId !== catalogId) return item;
        return {
          ...item,
          ...patch,
          childSeats:
            patch.childSeats != null ? clampChildSeats(patch.childSeats) : item.childSeats,
        };
      }),
    }));
  }, []);

  const removeItem = useCallback(
    (catalogId) => {
      setCartState((prev) => {
        const target = prev.items.find((i) => i.catalogId === catalogId);
        if (target) {
          setLastRemoved(target);
          showToast(`Removed "${target.title}" from cart.`, { type: 'info', canUndo: true });
        }
        return {
          ...prev,
          items: prev.items.filter((i) => i.catalogId !== catalogId),
        };
      });
    },
    [showToast]
  );

  const undoRemove = useCallback(() => {
    if (!lastRemoved) return;
    const itemToRestore = lastRemoved;
    setLastRemoved(null);
    setCartState((prev) => {
      const res = upsertCartItem(prev.items, itemToRestore);
      return { ...prev, items: res.items };
    });
    showToast(`Restored "${itemToRestore.title}" to your cart.`, { type: 'success' });
  }, [lastRemoved, showToast]);

  const saveForLater = useCallback(
    (catalogId) => {
      setCartState((prev) => {
        const target = prev.items.find((i) => i.catalogId === catalogId);
        if (!target) return prev;
        showToast(`Saved "${target.title}" for later.`, { type: 'info' });
        return {
          ...prev,
          items: prev.items.filter((i) => i.catalogId !== catalogId),
          savedForLater: [
            target,
            ...prev.savedForLater.filter((s) => s.catalogId !== catalogId),
          ],
        };
      });
    },
    [showToast]
  );

  const moveToCart = useCallback(
    (catalogId) => {
      setCartState((prev) => {
        const target = prev.savedForLater.find((s) => s.catalogId === catalogId);
        if (!target) return prev;
        const res = upsertCartItem(prev.items, target);
        showToast(`Moved "${target.title}" back to your cart.`, { type: 'success' });
        return {
          ...prev,
          items: res.items,
          savedForLater: prev.savedForLater.filter((s) => s.catalogId !== catalogId),
        };
      });
    },
    [showToast]
  );

  const removeSavedItem = useCallback((catalogId) => {
    setCartState((prev) => ({
      ...prev,
      savedForLater: prev.savedForLater.filter((s) => s.catalogId !== catalogId),
    }));
  }, []);

  const setCountryCode = useCallback((countryCode) => {
    setCartState((prev) => ({ ...prev, countryCode }));
  }, []);

  const applyPromoCode = useCallback((code) => {
    const clean = String(code || '').trim().toUpperCase();
    setCartState((prev) => ({ ...prev, promoCode: clean }));
  }, []);

  const clearPromoCode = useCallback(() => {
    setCartState((prev) => ({ ...prev, promoCode: '' }));
  }, []);

  const clearCart = useCallback(() => {
    setCartState((prev) => ({
      ...prev,
      items: [],
      promoCode: '',
    }));
  }, []);

  const openDrawer = useCallback((triggerEl = null) => {
    if (triggerEl) lastTriggerRef.current = triggerEl;
    setIsDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
    if (lastTriggerRef.current && typeof lastTriggerRef.current.focus === 'function') {
      setTimeout(() => lastTriggerRef.current?.focus(), 0);
    }
  }, []);

  const totals = useMemo(
    () =>
      calculateCartTotals({
        items: cartState.items,
        countryCode: cartState.countryCode,
        promoCode: cartState.promoCode,
      }),
    [cartState.items, cartState.countryCode, cartState.promoCode]
  );

  const isInCart = useCallback(
    (catalogId) => cartState.items.some((i) => i.catalogId === catalogId),
    [cartState.items]
  );

  const hasIntelliaPlayInOrder = useMemo(
    () =>
      cartState.items.some(
        (i) => i.catalogId === 'intellia-play' || i.includeIntelliaPlay
      ),
    [cartState.items]
  );

  return (
    <CartContext.Provider
      value={{
        cartState,
        totals,
        storageError,
        isDrawerOpen,
        toast,
        lastRemoved,
        hasIntelliaPlayInOrder,
        isInCart,
        addItem,
        updateItem,
        removeItem,
        undoRemove,
        saveForLater,
        moveToCart,
        removeSavedItem,
        setCountryCode,
        applyPromoCode,
        clearPromoCode,
        clearCart,
        openDrawer,
        closeDrawer,
        dismissToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
