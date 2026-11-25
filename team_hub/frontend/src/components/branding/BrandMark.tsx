import React from 'react';
import { cn } from '../../lib/utils';

export interface BrandMarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className, size = 'md' }) => {
  const sizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  return (
    <div
      className={cn(
        'relative rounded-lg bg-neutral-950 text-white flex items-center justify-center font-bold overflow-hidden border border-neutral-800 shadow-sm shrink-0',
        sizes[size],
        className
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-orange-700 opacity-90" />
      <div className="relative z-10 text-white font-extrabold tracking-tighter text-xs">
        BM
      </div>
    </div>
  );
};
