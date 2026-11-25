import React from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverEffect?: boolean;
  bordered?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  hoverEffect = false,
  bordered = true,
  ...props
}) => {
  return (
    <div
      className={cn(
        'bg-white dark:bg-neutral-900 rounded-xl overflow-hidden transition-all duration-300',
        bordered && 'border border-neutral-200/80 dark:border-neutral-800',
        hoverEffect &&
          'hover:shadow-xl hover:border-sky-200 dark:hover:border-sky-800 hover:-translate-y-1',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
