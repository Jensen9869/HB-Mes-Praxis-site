import React from 'react';
import { ImageWithFallback } from '../ui/ImageWithFallback';
import { cn } from '../../lib/utils';
import { getInitials } from '../../lib/initials';
import { getAvatarColor } from '../../lib/avatarColor';
import { User } from 'lucide-react';

export interface PersonAvatarProps {
  photoUrl?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
}

export const PersonAvatar: React.FC<PersonAvatarProps> = ({
  photoUrl,
  name,
  size = 'md',
  className,
}) => {
  const sizes = {
    sm: 'w-10 h-10 text-xs',
    md: 'w-14 h-14 text-sm',
    lg: 'w-20 h-20 text-base',
    xl: 'w-28 h-28 sm:w-36 sm:h-36 text-xl',
    '2xl': 'w-36 h-36 sm:w-48 sm:h-48 text-2xl',
  };

  // Attractive deterministic placeholder (spec section 23): initials from
  // the person's name; generic icon only when no usable name exists.
  const initials = getInitials(name);
  const backgroundColor = initials ? getAvatarColor(name) : undefined;
  const hasColoredFallback = !!initials;

  return (
    <div
      className={cn(
        'relative rounded-2xl overflow-hidden shrink-0 flex items-center justify-center shadow-xs border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-800',
        sizes[size],
        className
      )}
      style={hasColoredFallback ? { backgroundColor } : undefined}
    >
      <ImageWithFallback
        src={photoUrl}
        alt={name}
        className="object-top"
        containerClassName={hasColoredFallback ? 'bg-transparent dark:bg-transparent' : undefined}
        fallbackContainerClassName={hasColoredFallback ? 'bg-transparent dark:bg-transparent' : undefined}
        fallbackIcon={
          initials ? (
            <span
              aria-hidden
              className="font-semibold tracking-wide text-white select-none"
            >
              {initials}
            </span>
          ) : (
            <User className="w-1/2 h-1/2 text-neutral-400 opacity-60" />
          )
        }
      />
    </div>
  );
};
