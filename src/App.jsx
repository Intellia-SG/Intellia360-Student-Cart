import React from 'react';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { RouterProvider, useRouter } from './context/RouterContext.jsx';
import { SiteHeader } from './components/SiteHeader.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { ToastBanner } from './components/ToastBanner.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { CoursesPage } from './pages/CoursesPage.jsx';
import { PricingPage } from './pages/PricingPage.jsx';
import { CartPage } from './pages/CartPage.jsx';
import { CheckoutPage } from './pages/CheckoutPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { LessonPage } from './pages/LessonPage.jsx';

function AppShell() {
  const { pathname } = useRouter();
  const isLessonRoute = pathname === '/lesson';

  if (isLessonRoute) {
    return (
      <>
        <LessonPage />
        <ToastBanner />
      </>
    );
  }

  let page = <HomePage />;
  if (pathname === '/courses') page = <CoursesPage />;
  else if (pathname === '/pricing') page = <PricingPage />;
  else if (pathname === '/cart') page = <CartPage />;
  else if (pathname === '/checkout') page = <CheckoutPage />;
  else if (pathname === '/login') page = <LoginPage />;
  else if (pathname === '/dashboard') page = <DashboardPage />;

  return (
    <div className="app-container">
      <SiteHeader />
      <main className="flex flex-1 flex-col">{page}</main>
      <footer className="relative z-10 border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 py-6 text-center text-xs font-semibold text-[#64748B]">
        Intellia360 · LKG–Grade 12 AI Math Learning, Plus & Ultra Memberships & IntelliaPlay Arena
      </footer>
      <CartDrawer />
      <ToastBanner />
    </div>
  );
}

export function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </AuthProvider>
    </RouterProvider>
  );
}
