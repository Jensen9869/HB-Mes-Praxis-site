import React from 'react';
import { Link } from 'react-router-dom';
import { Person } from '../../types/person';
import { formatPersonName } from '../../lib/formatters';
import { PersonAvatar } from './PersonAvatar';
import { PersonMeta } from './PersonMeta';
import { LinkedInButton } from './LinkedInButton';
import { Card } from '../ui/Card';
import { ArrowRight } from 'lucide-react';

export interface PersonCardProps {
  person: Person;
  showCategory?: boolean;
}

export const PersonCard: React.FC<PersonCardProps> = ({
  person,
  showCategory = true,
}) => {
  const fullName = formatPersonName(person.first_name, person.last_name);
  const profileUrl = `/teamhub/people/${person.slug || person.id}`;

  return (
    <Card
      hoverEffect
      className="group relative flex flex-col justify-between p-5 bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800"
    >
      <div>
        {/* Header: Avatar + Top Actions */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <Link to={profileUrl} className="block group-hover:opacity-95 transition-opacity">
            <PersonAvatar
              photoUrl={person.photo_url}
              name={fullName}
              size="lg"
            />
          </Link>
          <div className="flex items-center gap-1.5">
            {person.linkedin_url && (
              <LinkedInButton url={person.linkedin_url} size="sm" />
            )}
          </div>
        </div>

        {/* Identity info */}
        <div>
          <Link
            to={profileUrl}
            className="block group-hover:text-[#ea580c] transition-colors"
          >
            <h4 className="text-base font-bold text-neutral-900 dark:text-neutral-100 tracking-tight leading-snug">
              {fullName}
            </h4>
          </Link>
          <p className="text-xs font-medium text-[#ea580c] dark:text-orange-400 mt-0.5 mb-2.5">
            {person.role || 'Team Member'}
          </p>
        </div>

        {/* Metadata badges */}
        <div className="mb-3.5">
          <PersonMeta person={person} showCategory={showCategory} />
        </div>

        {/* Brief Bio */}
        {person.bio && (
          <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-3 leading-relaxed mb-4">
            {person.bio}
          </p>
        )}
      </div>

      {/* Footer / CTA Action */}
      <div className="pt-3.5 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between mt-auto">
        <Link
          to={profileUrl}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-300 group-hover:text-[#ea580c] dark:group-hover:text-orange-400 transition-colors"
        >
          <span>View Profile</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </Card>
  );
};
