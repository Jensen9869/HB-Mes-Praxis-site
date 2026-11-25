import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
  onClick?: () => void;
  active?: boolean;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = '' }) => {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center space-x-2 text-sm text-slate-500 overflow-x-auto py-1 ${className}`}
    >
      <Link
        to="/teamhub/partners/university"
        className="flex items-center gap-1.5 hover:text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:ring-offset-2 rounded"
      >
        <Home className="w-4 h-4" aria-hidden="true" />
        <span className="sr-only">Home</span>
      </Link>

      {items.map((item, index) => {
        const isLast = index === items.length - 1 || item.active;
        return (
          <React.Fragment key={index}>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            {isLast || !item.to ? (
              <span
                className={`font-semibold truncate max-w-[200px] sm:max-w-none ${
                  isLast ? 'text-slate-900' : 'text-slate-600'
                }`}
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
            ) : (
              <Link
                to={item.to}
                className="hover:text-[#0ea5e9] transition-colors focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:ring-offset-2 rounded truncate max-w-[150px] sm:max-w-none"
              >
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
