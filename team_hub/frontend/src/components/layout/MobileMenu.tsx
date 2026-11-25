import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { X, Search, ShieldCheck, ArrowRight } from 'lucide-react';
import { Logo } from '../branding/Logo';
import { Button } from '../ui/Button';
import { useFocusTrap } from '../../hooks/useFocusTrap';

export interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose }) => {
  const containerRef = useFocusTrap(isOpen, onClose);

  if (!isOpen) return null;

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'TeamHub Overview', path: '/teamhub' },
    { name: 'All Teams', path: '/teamhub/teams' },
    { name: 'BM Associates', path: '/teamhub/associates' },
    { name: 'BM Alumni', path: '/teamhub/alumni' },
    { name: 'BM Partners', path: '/teamhub/partners' },
    { name: 'BM Founders', path: '/teamhub/founders' },
    { name: 'Search Members', path: '/teamhub/search' },
  ];

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation Menu"
      className="fixed inset-0 z-50 md:hidden flex flex-col bg-neutral-950/98 text-white backdrop-blur-lg animate-in fade-in duration-200"
    >
      <div className="flex items-center justify-between px-6 h-16 border-b border-neutral-800 shrink-0">
        <Logo variant="light" size="sm" isLink={false} />
        <button
          onClick={onClose}
          className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          aria-label="Close navigation menu"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col justify-between space-y-6">
        <div className="space-y-2">
          <div className="pb-3">
            <Link
              to="/teamhub/search"
              onClick={onClose}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
            >
              <Search className="w-4 h-4 text-[#ea580c]" />
              <span>Search people, teams, roles...</span>
            </Link>
          </div>

          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 px-3 py-1">
            TeamHub Navigation
          </p>

          <nav className="space-y-1" aria-label="Mobile TeamHub Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-white bg-[#ea580c] font-semibold shadow-xs'
                      : 'text-neutral-300 hover:text-white hover:bg-neutral-900'
                  }`
                }
              >
                <span>{item.name}</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-50" />
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="pt-6 border-t border-neutral-800 space-y-3 shrink-0">
          <Link to="/teamhub/teams" onClick={onClose} className="block w-full">
            <Button variant="primary" size="lg" className="w-full">
              Explore All Teams
            </Button>
          </Link>
          <Link to="/admin" onClick={onClose} className="block w-full">
            <Button variant="secondary" size="md" className="w-full" icon={<ShieldCheck className="w-4 h-4" />}>
              Admin Portal
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

