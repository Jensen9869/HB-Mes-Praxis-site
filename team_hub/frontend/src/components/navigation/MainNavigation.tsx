import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '../../lib/utils';

export interface MainNavigationProps {
  className?: string;
  isTransparent?: boolean;
}

export const MainNavigation: React.FC<MainNavigationProps> = ({
  className,
  isTransparent = false,
}) => {
  const navItems: Array<{ name: string; path: string; end?: boolean }> = [
    { name: 'Home', path: '/', end: true },
    { name: 'TeamHub', path: '/teamhub', end: true },
    { name: 'Teams', path: '/teamhub/teams' },
    { name: 'Associates', path: '/teamhub/associates', end: true },
    { name: 'Alumni', path: '/teamhub/alumni', end: true },
    { name: 'Partners', path: '/teamhub/partners', end: true },
    { name: 'Founders', path: '/teamhub/founders', end: true },
  ];

  return (
    <nav className={cn('hidden md:flex items-center gap-1 lg:gap-2', className)} aria-label="Main Navigation">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.end}
          className={({ isActive }) =>
            cn(
              'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-150',
              isTransparent
                ? isActive
                  ? 'text-white bg-white/20 font-semibold'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
                : isActive
                ? 'text-[#ea580c] bg-orange-500/10 font-semibold'
                : 'text-neutral-700 dark:text-neutral-300 hover:text-sky-700 dark:hover:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-900/20'
            )
          }
        >
          {item.name}
        </NavLink>
      ))}
    </nav>
  );
};
