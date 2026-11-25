import React from 'react';
import { Link } from 'react-router-dom';
import { PageContainer } from './PageContainer';
import { ShieldCheck } from 'lucide-react';

export interface LegalSection {
  heading: string;
  body: React.ReactNode;
}

export interface LegalPageProps {
  title: string;
  updated: string;
  intro: React.ReactNode;
  sections: LegalSection[];
}

export const LegalPage: React.FC<LegalPageProps> = ({
  title,
  updated,
  intro,
  sections,
}) => {
  return (
    <PageContainer size="sm">
      <div className="py-14 sm:py-20">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#ea580c] bg-orange-500/10 px-3 py-1.5 rounded-lg mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Last updated: {updated}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white tracking-tight mb-3">
            {title}
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-2xl">
            {intro}
          </p>
        </div>

        <div className="space-y-8">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">
                {section.heading}
              </h2>
              <div className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed space-y-3">
                {section.body}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-neutral-200 dark:border-neutral-800 text-sm text-neutral-600 dark:text-neutral-400 flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/" className="hover:text-[#ea580c] transition-colors">
            Home
          </Link>
          <Link to="/privacy-policy" className="hover:text-[#ea580c] transition-colors">
            Privacy Policy
          </Link>
          <Link to="/security" className="hover:text-[#ea580c] transition-colors">
            Security
          </Link>
          <Link to="/terms" className="hover:text-[#ea580c] transition-colors">
            Terms &amp; Conditions
          </Link>
        </div>
      </div>
    </PageContainer>
  );
};