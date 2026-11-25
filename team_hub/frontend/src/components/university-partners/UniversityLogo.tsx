import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { cn } from '../../lib/utils';
import { getInitials } from '../../lib/initials';
import { getAvatarColor } from '../../lib/avatarColor';

interface UniversityLogoProps {
  name: string;
  logoUrl?: string | null;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const UniversityLogo: React.FC<UniversityLogoProps> = ({
  name,
  logoUrl,
  className,
  size = 'md',
}) => {
  const [imageError, setImageError] = useState(false);

  const sizeClasses = {
    sm: 'w-10 h-10 text-xs',
    md: 'w-14 h-14 text-sm',
    lg: 'w-20 h-20 text-base',
  };

  const iconSizes = {
    sm: 'w-5 h-5',
    md: 'w-7 h-7',
    lg: 'w-10 h-10',
  };

  const initials = getInitials(name);
  const fallbackColor = getAvatarColor(name);

  return (
    <div
      className={cn(
        'relative flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 overflow-hidden shrink-0 shadow-xs transition-colors p-1.5',
        sizeClasses[size],
        className
      )}
      title={name}
      aria-label={`${name} logo`}
    >
      {logoUrl && !imageError ? (
        <img
          src={logoUrl}
          alt={`${name} official logo`}
          className="w-full h-full object-contain"
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          loading="lazy"
        />
      ) : initials ? (
        <div
          className="w-full h-full flex items-center justify-center font-bold text-white uppercase tracking-wider"
          style={{ backgroundColor: fallbackColor }}
        >
          {initials}
        </div>
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-500">
          <GraduationCap className={cn('text-slate-400', iconSizes[size])} aria-hidden="true" />
        </div>
      )}
    </div>
  );
};
