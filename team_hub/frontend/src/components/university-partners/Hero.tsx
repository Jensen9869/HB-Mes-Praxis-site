import React from 'react';
import { Breadcrumbs, BreadcrumbItem } from './Breadcrumbs';

interface HeroProps {
  breadcrumbs?: BreadcrumbItem[];
  title: string;
  subtitle?: string;
  badgeText?: string;
  children?: React.ReactNode;
}

export const Hero: React.FC<HeroProps> = ({
  breadcrumbs,
  title,
  subtitle,
  badgeText = 'Academic Alliances',
  children,
}) => {
  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <div className="mb-6">
            <Breadcrumbs items={breadcrumbs} />
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-[#ea580c] border border-orange-200/60 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ea580c]" />
              {badgeText}
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
          {children && <div className="shrink-0 flex items-center gap-3">{children}</div>}
        </div>
      </div>
    </div>
  );
};
