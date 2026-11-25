import React from 'react';
import { Badge } from '../ui/Badge';
import { formatCategoryLabel } from '../../lib/formatters';
import { Person } from '../../types/person';
import { ShieldAlert, Users, Layers, Award } from 'lucide-react';

export interface PersonMetaProps {
  person: Person;
  showCategory?: boolean;
}

export const PersonMeta: React.FC<PersonMetaProps> = ({ person, showCategory = true }) => {
  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-1">
      {person.is_lead && (
        <Badge variant="lead" size="sm">
          <Award className="w-3 h-3 text-amber-600 dark:text-amber-400" />
          <span>Project Lead</span>
        </Badge>
      )}

      {person.team_name && (
        <Badge variant="neutral" size="sm">
          <Layers className="w-3 h-3 text-neutral-500" />
          <span>{person.team_name}</span>
        </Badge>
      )}

      {person.group_name && (
        <Badge variant="outline" size="sm">
          <Users className="w-3 h-3 text-neutral-400" />
          <span>{person.group_name}</span>
        </Badge>
      )}

      {showCategory && person.category && (
        <Badge variant="primary" size="sm">
          <span>{formatCategoryLabel(person.category)}</span>
        </Badge>
      )}

      {!person.is_active && (
        <Badge variant="warning" size="sm">
          <ShieldAlert className="w-3 h-3" />
          <span>Inactive</span>
        </Badge>
      )}
    </div>
  );
};
