import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => (
  <div className={`animate-pulse bg-slate-200/80 rounded-md ${className}`} />
);

export const StatsLoading: React.FC = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="p-5 bg-white rounded-xl border border-slate-200 flex items-center gap-4">
        <Skeleton className="w-12 h-12 rounded-lg" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-3.5 w-24" />
        </div>
      </div>
    ))}
  </div>
);

export const RegionCardSkeleton: React.FC = () => (
  <div className="p-6 bg-white rounded-2xl border border-slate-200 flex flex-col justify-between h-[240px]">
    <div>
      <div className="flex justify-between items-center mb-3">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-2 w-2 rounded-full" />
      </div>
      <Skeleton className="h-6 w-3/4 mb-3" />
      <Skeleton className="h-4 w-full mb-2" />
      <Skeleton className="h-4 w-4/5 mb-4" />
    </div>
    <Skeleton className="h-14 w-full rounded-xl" />
  </div>
);

export const PageLoading: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
    <StatsLoading />
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <RegionCardSkeleton key={i} />
      ))}
    </div>
  </div>
);
