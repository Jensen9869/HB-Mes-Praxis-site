import React from 'react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/ui/Button';
import { Home, Layers, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <PageContainer>
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
        <div className="w-16 h-16 rounded-2xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center mb-6 font-bold text-2xl">
          404
        </div>
        <h1 className="text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight mb-2">
          Page Not Found
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-md mb-8 leading-relaxed">
          The page, team, or profile you requested does not exist or may have been relocated.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/">
            <Button variant="primary" size="md" icon={<Home className="w-4 h-4" />} iconPosition="left">
              Return Home
            </Button>
          </Link>
          <Link to="/teamhub">
            <Button variant="outline" size="md" icon={<Layers className="w-4 h-4" />} iconPosition="left">
              TeamHub Overview
            </Button>
          </Link>
        </div>
      </div>
    </PageContainer>
  );
};
