import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Search, ShieldCheck } from 'lucide-react';
import { Logo } from '../branding/Logo';
import { MainNavigation } from '../navigation/MainNavigation';
import { Button } from '../ui/Button';
import { MobileMenu } from './MobileMenu';
import { PageContainer } from './PageContainer';
import { cn } from '../../lib/utils';

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-40 h-16 flex items-center transition-all duration-300',
          'bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800 shadow-xs text-neutral-900 dark:text-white'
        )}
      >
        <PageContainer>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 lg:gap-6">
              <Logo variant="auto" />
              <MainNavigation isTransparent={false} />
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/teamhub/search"
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500',
                  'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-sky-50 dark:hover:bg-sky-900/20 hover:text-sky-700 dark:hover:text-sky-300 hover:border-sky-200 dark:hover:border-sky-800 border border-neutral-200 dark:border-neutral-700'
                )}
                aria-label="Search members"
                title="Search members"
              >
                <Search className="w-3.5 h-3.5 text-[#ea580c]" />
                <span className="hidden sm:inline font-medium">Search</span>
              </Link>

              <Link to="/admin" className="hidden lg:inline-flex">
                <Button
                  variant="outline"
                  size="sm"
                  icon={<ShieldCheck className="w-3.5 h-3.5" />}
                  iconPosition="left"
                >
                  Admin
                </Button>
              </Link>

              <Link to="/teamhub/teams" className="hidden sm:inline-flex">
                <Button variant="primary" size="sm">
                  Explore Teams
                </Button>
              </Link>

              <button
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden p-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 text-neutral-800 dark:text-neutral-200 hover:bg-sky-50 dark:hover:bg-sky-900/20 hover:text-sky-700 dark:hover:text-sky-300"
                aria-label="Open mobile navigation menu"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </PageContainer>
      </header>

      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </>
  );
};
