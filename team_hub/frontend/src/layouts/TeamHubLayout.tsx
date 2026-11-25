import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';

export const TeamHubLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 antialiased">
      <Header />

      <main className="flex-1 pt-16 py-8">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};
