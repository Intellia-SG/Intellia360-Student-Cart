import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { MAX_CHILD_SEATS } from '../utils/pricing.js';

const AUTH_STORAGE_KEY = 'intellia360_auth_v1';

function getOrdersStorageKey(userId) {
  return `intellia360_orders_${userId}_v1`;
}

function readJson(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors safely
  }
}

function createLinkCode(seed = '') {
  const hash = Math.abs(
    seed.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 1731)
  );
  return `INT-${String(1000 + (hash % 9000))}`;
}

function createUserId(email) {
  return email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readJson(AUTH_STORAGE_KEY, null));
  const [orders, setOrders] = useState(() => {
    const savedUser = readJson(AUTH_STORAGE_KEY, null);
    return savedUser ? readJson(getOrdersStorageKey(savedUser.id), []) : [];
  });

  useEffect(() => {
    if (user) {
      writeJson(AUTH_STORAGE_KEY, user);
      setOrders(readJson(getOrdersStorageKey(user.id), []));
    } else if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
      } catch {
        // Ignore storage error
      }
      setOrders([]);
    }
  }, [user]);

  const signIn = useCallback(({ email, password, name, role = 'parent' }) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!password || String(password).length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }

    const userId = createUserId(cleanEmail);
    const existingProfiles = readJson('intellia360_profiles_v1', {});
    const existing = existingProfiles[userId];

    const displayName =
      (name && String(name).trim()) ||
      existing?.name ||
      cleanEmail.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    const defaultChildren =
      existing?.children && existing.children.length > 0
        ? existing.children
        : [
            {
              id: `${userId}_child_1`,
              name: role === 'student' ? displayName : 'Aarav',
              gradeCode: 'Grade 6',
              linkCode: createLinkCode(`${cleanEmail}-1`),
            },
          ];

    const nextUser = {
      id: userId,
      email: cleanEmail,
      name: displayName,
      role: existing?.role || role,
      children: defaultChildren.slice(0, MAX_CHILD_SEATS),
      signedInAt: new Date().toISOString(),
    };

    existingProfiles[userId] = nextUser;
    writeJson('intellia360_profiles_v1', existingProfiles);
    setUser(nextUser);
    return { ok: true, user: nextUser };
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
  }, []);

  const updateChildProfiles = useCallback(
    (nextChildren) => {
      if (!user) return;
      const sanitized = nextChildren
        .slice(0, MAX_CHILD_SEATS)
        .map((c, idx) => ({
          id: c.id || `${user.id}_child_${Date.now()}_${idx}`,
          name: String(c.name || '').trim() || `Learner ${idx + 1}`,
          gradeCode: c.gradeCode || 'Grade 6',
          linkCode: c.linkCode || createLinkCode(`${user.email}-${idx + 1}-${c.name || ''}`),
        }));

      const nextUser = { ...user, children: sanitized };
      setUser(nextUser);
      const existingProfiles = readJson('intellia360_profiles_v1', {});
      existingProfiles[user.id] = nextUser;
      writeJson('intellia360_profiles_v1', existingProfiles);
    },
    [user]
  );

  const recordOrder = useCallback(
    (orderRecord) => {
      if (!user) return;
      const key = getOrdersStorageKey(user.id);
      const prev = readJson(key, []);
      const next = [orderRecord, ...prev];
      writeJson(key, next);
      setOrders(next);
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        orders,
        signIn,
        signOut,
        updateChildProfiles,
        recordOrder,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
