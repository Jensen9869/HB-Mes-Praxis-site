import React from 'react';
import { CategoryPage } from './CategoryPage';
import { usePageTitle } from '../hooks/usePageTitle';

export const FoundersPage: React.FC = () => {
  usePageTitle('Founders');
  return (
    <CategoryPage
      categoryKey="founders"
      title="BM Founders"
      tagline="Pioneering Visionaries & Architectural Creators"
      description="The foundational leadership and early visionaries who established BirthdayMessaging's mission, values, and core principles."
    />
  );
};
