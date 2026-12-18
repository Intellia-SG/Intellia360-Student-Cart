import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { stopNarration } from '../audio.js';

const RouterContext = createContext(null);

function parseLocation() {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '' };
  }
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  };
}

export function RouterProvider({ children }) {
  const [location, setLocation] = useState(parseLocation);

  useEffect(() => {
    const onPopState = () => {
      stopNarration();
      setLocation(parseLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      stopNarration();
    };
  }, []);

  const navigate = useCallback((to, { replace = false } = {}) => {
    stopNarration();
    if (typeof window === 'undefined') return;
    const url = new URL(to, window.location.origin);
    const nextPath = url.pathname || '/';
    const nextSearch = url.search || '';

    if (replace) {
      window.history.replaceState({}, '', `${nextPath}${nextSearch}`);
    } else {
      window.history.pushState({}, '', `${nextPath}${nextSearch}`);
    }
    setLocation({ pathname: nextPath, search: nextSearch });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const searchParams = new URLSearchParams(location.search);

  return (
    <RouterContext.Provider
      value={{
        pathname: location.pathname,
        search: location.search,
        searchParams,
        navigate,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}
