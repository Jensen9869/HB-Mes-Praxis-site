import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { BrandMark } from './BrandMark';

export interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'auto';
  size?: 'sm' | 'md' | 'lg';
  isLink?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className,
  variant = 'auto',
  size = 'md',
  isLink = true,
}) => {
  const textColors = {
    light: 'text-white',
    dark: 'text-neutral-900',
    auto: 'text-neutral-900 dark:text-white',
  };

  const subColors = {
    light: 'text-neutral-300',
    dark: 'text-neutral-500',
    auto: 'text-neutral-500 dark:text-neutral-400',
  };

  const content = (
    <div className={cn('inline-flex items-center gap-2.5 group', className)}>
      <BrandMark size={size} />
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            'font-bold tracking-tight text-base font-sans',
            textColors[variant]
          )}
        >
          BM <span className="text-[#ea580c]">TeamHub</span>
        </span>
        <span className={cn('text-[10px] font-medium tracking-wider uppercase', subColors[variant])}>
          People & Teams
        </span>
      </div>
    </div>
  );

  if (isLink) {
    return (
      <Link to="/" className="inline-block focus:outline-none focus:ring-2 focus:ring-[#ea580c] rounded-lg">
        {content}
      </Link>
    );
  }

  return content;
};
