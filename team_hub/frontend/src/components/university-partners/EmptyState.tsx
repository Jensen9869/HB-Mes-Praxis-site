import React from 'react';
import { Building2, Plus, Search } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ElementType;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No University Partners Found',
  description = 'University partner information is not currently available.',
  actionText,
  onAction,
  icon: Icon = Building2,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-xs max-w-xl mx-auto">
      <div className="p-4 rounded-2xl bg-slate-100 text-slate-400 mb-4">
        <Icon className="w-8 h-8" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm text-slate-500 max-w-md leading-relaxed">{description}</p>
      {actionText && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] transition-colors focus:ring-2 focus:ring-[#ea580c] focus:ring-offset-2"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{actionText}</span>
        </button>
      )}
    </div>
  );
};
