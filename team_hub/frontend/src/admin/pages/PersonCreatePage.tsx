import React from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { PersonForm } from '../components/PersonForm';
import { peopleApi } from '../../api/people.api';
import { PersonFormData } from '../../types/person';
import { Breadcrumbs } from '../../components/navigation/Breadcrumbs';

export const PersonCreatePage: React.FC = () => {
  usePageTitle('New Person');
  const handleSubmit = async (data: PersonFormData) => {
    await peopleApi.createPerson(data);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Add New Member
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Create a new member profile with team assignment, group role, bio, and LinkedIn credentials.
        </p>
      </div>

      <PersonForm onSubmit={handleSubmit} isEditing={false} />
    </div>
  );
};

