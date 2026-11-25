import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { cn } from '../lib/utils';

export const PublicLayout: React.FC = () => {
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 antialiased selection:bg-[#ea580c]/20 selection:text-[#ea580c]">
      <Header />
      <main className={cn('flex-1 w-full flex flex-col', !isHomePage && 'pt-16')}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
