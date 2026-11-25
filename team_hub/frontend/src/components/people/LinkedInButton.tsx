import React from 'react';
import { ExternalLink } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface LinkedInButtonProps {
  url?: string;
  className?: string;
  size?: 'sm' | 'md';
  variant?: 'icon' | 'full';
}

export const LinkedInButton: React.FC<LinkedInButtonProps> = ({
  url,
  className,
  size = 'sm',
  variant = 'icon',
}) => {
  if (!url || url.trim() === '') {
    return null;
  }

  const sizes = {
    sm: 'p-1.5 text-xs gap-1.5',
    md: 'px-3 py-1.5 text-xs gap-2 font-medium',
  };

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex items-center justify-center rounded-lg bg-[#0077b5]/10 text-[#0077b5] dark:text-[#38a6de] hover:bg-[#0077b5] hover:text-white transition-colors border border-[#0077b5]/20 focus:outline-none focus:ring-2 focus:ring-[#0077b5]',
        sizes[size],
        className
      )}
      aria-label="View LinkedIn Profile"
      onClick={(e) => e.stopPropagation()}
    >
      <svg
        className="w-3.5 h-3.5 fill-current shrink-0"
        viewBox="0 0 24 24"
      >
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
      {variant === 'full' && (
        <>
          <span>LinkedIn</span>
          <ExternalLink className="w-3 h-3 opacity-70" />
        </>
      )}
    </a>
  );
};
