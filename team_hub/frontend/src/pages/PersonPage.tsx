import React from 'react';
import { useParams } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';
import { PageContainer } from '../components/layout/PageContainer';
import { PersonProfile } from '../components/people/PersonProfile';
import { usePerson } from '../hooks/usePerson';
import { Spinner } from '../components/ui/Spinner';
import { ErrorState } from '../components/ui/ErrorState';

export const PersonPage: React.FC = () => {
  usePageTitle('Person');
  const { slug } = useParams<{ slug: string }>();
  const { data: person, loading, error, refetch } = usePerson(slug);

  if (loading) {
    return (
      <PageContainer>
        <Spinner label="Loading member profile..." className="py-24" />
      </PageContainer>
    );
  }

  if (error || !person) {
    return (
      <PageContainer>
        <ErrorState
          title="Profile Not Found"
          message={error || `We could not find a profile for "${slug}".`}
          onRetry={refetch}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="py-4 pb-16">
        <PersonProfile person={person} />
      </div>
    </PageContainer>
  );
};
