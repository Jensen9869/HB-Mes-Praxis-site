import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message = "We couldn't load the university partners right now.",
  onRetry,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl border border-red-200/80 shadow-xs max-w-lg mx-auto">
      <div className="p-3.5 rounded-2xl bg-red-50 text-red-500 mb-4">
        <AlertCircle className="w-8 h-8" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-slate-900">Unable to Load Data</h3>
      <p className="mt-2 text-sm text-slate-600 max-w-md leading-relaxed">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] transition-colors focus:ring-2 focus:ring-[#ea580c] focus:ring-offset-2"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
};
