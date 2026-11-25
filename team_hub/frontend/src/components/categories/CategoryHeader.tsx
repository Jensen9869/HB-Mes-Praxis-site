import React from 'react';
import { Breadcrumbs } from '../navigation/Breadcrumbs';
import { BackButton } from '../navigation/BackButton';
import { Users, UserCheck, Award, Sparkles } from 'lucide-react';

export interface CategoryHeaderProps {
  title: string;
  tagline?: string;
  description: string;
  categoryKey: string;
  memberCount?: number;
}

export const CategoryHeader: React.FC<CategoryHeaderProps> = ({
  title,
  tagline,
  description,
  categoryKey,
  memberCount,
}) => {
  const getIcon = (key: string) => {
    switch (key) {
      case 'associates':
        return <Users className="w-8 h-8" />;
      case 'alumni':
        return <UserCheck className="w-8 h-8" />;
      case 'partners':
        return <Award className="w-8 h-8" />;
      case 'founders':
        return <Sparkles className="w-8 h-8" />;
      default:
        return <Users className="w-8 h-8" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-neutral-200 dark:border-neutral-800">
        <Breadcrumbs
          items={[
            { label: 'TeamHub', path: '/teamhub' },
            { label: title },
          ]}
        />
        <BackButton fallbackPath="/teamhub" label="Back to TeamHub" />
      </div>

      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="w-14 h-14 rounded-2xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center shrink-0">
            {getIcon(categoryKey)}
          </div>
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#ea580c]">
              Organizational Category
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
              {title}
            </h1>
            {tagline && (
              <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                {tagline}
              </p>
            )}
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed pt-1">
              {description}
            </p>
          </div>
        </div>

        {memberCount !== undefined && (
          <div className="sm:text-right bg-neutral-50 dark:bg-neutral-800/80 p-4 rounded-xl border border-neutral-100 dark:border-neutral-800 self-stretch sm:self-auto flex sm:flex-col justify-between items-center sm:items-end">
            <span className="text-xs text-neutral-500 font-medium">Members</span>
            <span className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white">
              {memberCount} {memberCount === 1 ? 'Profile' : 'Profiles'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
