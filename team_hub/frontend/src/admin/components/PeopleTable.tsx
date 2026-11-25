import React from 'react';
import { Person } from '../../types/person';
import { formatPersonName, formatCategoryLabel } from '../../lib/formatters';
import { PersonAvatar } from '../../components/people/PersonAvatar';
import { Badge } from '../../components/ui/Badge';
import { LinkedInButton } from '../../components/people/LinkedInButton';
import { Link } from 'react-router-dom';
import { Edit2, Trash2, ShieldCheck, Award } from 'lucide-react';

export interface PeopleTableProps {
  people: Person[];
  onDelete: (id: string, name: string) => void;
  loading?: boolean;
}

export const PeopleTable: React.FC<PeopleTableProps> = ({
  people,
  onDelete,
  loading = false,
}) => {
  if (loading) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        Loading members...
      </div>
    );
  }

  if (!people || people.length === 0) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        No members found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs text-slate-600">
        <thead className="bg-white text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
          <tr>
            <th className="py-3 px-4">Member</th>
            <th className="py-3 px-4">Role</th>
            <th className="py-3 px-4">Team &amp; Group</th>
            <th className="py-3 px-4">Category</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 font-medium">
          {people.map((person) => {
            const fullName = formatPersonName(person.first_name, person.last_name);
            return (
              <tr key={person.id} className="hover:bg-sky-50 transition-colors">
                {/* Member Info */}
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <PersonAvatar
                      photoUrl={person.photo_url}
                      name={fullName}
                      size="sm"
                    />
                    <div>
                      <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <span>{fullName}</span>
                        {person.is_lead && (
                          <Award className="w-3.5 h-3.5 text-amber-400" aria-label="Project Lead" />
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500">{person.slug}</span>
                    </div>
                  </div>
                </td>

                {/* Role */}
                <td className="py-3 px-4 text-slate-700 font-medium">
                  {person.role || 'Member'}
                </td>

                {/* Team & Group */}
                <td className="py-3 px-4">
                  <div className="space-y-0.5">
                    <div className="text-slate-900 font-medium">{person.team_name || '—'}</div>
                    {person.group_name && (
                      <div className="text-[11px] text-slate-500">{person.group_name}</div>
                    )}
                  </div>
                </td>

                {/* Category */}
                <td className="py-3 px-4">
                  <Badge variant="primary" size="sm">
                    {formatCategoryLabel(person.category)}
                  </Badge>
                </td>

                {/* Status */}
                <td className="py-3 px-4">
                  {person.is_active ? (
                    <span className="text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      Active
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      Inactive
                    </span>
                  )}
                </td>

                {/* Actions */}
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {person.linkedin_url && (
                      <LinkedInButton url={person.linkedin_url} size="sm" />
                    )}
                    <Link
                      to={`/admin/people/${person.id}/edit`}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-sky-50 hover:text-sky-700 hover:border-sky-200 transition-colors"
                      title="Edit Person"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      onClick={() => onDelete(person.id, fullName)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                      title="Delete Person"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

