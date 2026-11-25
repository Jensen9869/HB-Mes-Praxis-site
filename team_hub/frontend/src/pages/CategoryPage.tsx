import React from 'react';
import { usePageTitle } from '../hooks/usePageTitle';
import { PageContainer } from '../components/layout/PageContainer';
import { CategoryHeader } from '../components/categories/CategoryHeader';
import { PersonGrid } from '../components/people/PersonGrid';
import { usePeople } from '../hooks/usePeople';
import { PersonCategory } from '../types/person';

export interface CategoryPageProps {
  categoryKey: PersonCategory;
  title: string;
  tagline?: string;
  description: string;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({
  categoryKey,
  title,
  tagline,
  description,
}) => {
  usePageTitle('Category');
  const { data: people, loading } = usePeople({
    category: categoryKey,
    is_active: true,
  });

  return (
    <PageContainer>
      <div className="space-y-8 pb-16">
        <CategoryHeader
          title={title}
          tagline={tagline}
          description={description}
          categoryKey={categoryKey}
          memberCount={people.length}
        />

        <div className="space-y-4">
          <PersonGrid
            people={people}
            loading={loading}
            emptyTitle={`No ${title} listed yet`}
            emptyDescription={`There are currently no individuals listed under the ${title} category.`}
            columns={3}
            showCategory={false}
          />
        </div>
      </div>
    </PageContainer>
  );
};
