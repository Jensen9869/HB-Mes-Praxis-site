import React from 'react';
import { useRouteError, Link } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/ui/Button';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

export const ErrorPage: React.FC = () => {
  const error = useRouteError() as Error | undefined;

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-white p-6">
      <PageContainer size="sm">
        <div className="text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Application Error
            </h1>
            <p className="text-sm text-neutral-400 max-w-md mx-auto leading-relaxed">
              {error?.message || 'An unexpected error occurred in BM TeamHub.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#ea580c] hover:bg-[#c2410c] text-white transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload Application</span>
            </button>
            <Link to="/">
              <Button variant="outline" size="md" className="border-neutral-700 text-neutral-300 hover:bg-neutral-800">
                <Home className="w-4 h-4 mr-2" />
                <span>Return to Home</span>
              </Button>
            </Link>
          </div>
        </div>
      </PageContainer>
    </div>
  );
};
