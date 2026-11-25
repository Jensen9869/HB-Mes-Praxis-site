import React from 'react';
import { CategoryPage } from './CategoryPage';
import { usePageTitle } from '../hooks/usePageTitle';

export const AssociatesPage: React.FC = () => {
  usePageTitle('Associates');
  return (
    <CategoryPage
      categoryKey="associates"
      title="BM Associates"
      tagline="Active Contributors, Engineers, and Specialists"
      description="The active professional associates delivering technical engineering, strategic design, operations, and leadership across BirthdayMessaging."
    />
  );
};
