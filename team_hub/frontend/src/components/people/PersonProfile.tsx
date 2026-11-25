import React from 'react';
import { Link } from 'react-router-dom';
import { Person } from '../../types/person';
import { formatPersonName, formatCategoryLabel } from '../../lib/formatters';
import { PersonAvatar } from './PersonAvatar';
import { PersonMeta } from './PersonMeta';
import { LinkedInButton } from './LinkedInButton';
import { Card } from '../ui/Card';
import { Breadcrumbs } from '../navigation/Breadcrumbs';
import { BackButton } from '../navigation/BackButton';
import { 
  Building2, 
  Users, 
  Layers, 
  ShieldCheck, 
  Calendar, 
  ArrowRight
} from 'lucide-react';

export interface PersonProfileProps {
  person: Person;
}

export const PersonProfile: React.FC<PersonProfileProps> = ({ person }) => {
  const fullName = formatPersonName(person.first_name, person.last_name);

  const breadcrumbItems = [
    { label: 'TeamHub', path: '/teamhub' },
    ...(person.team_name && person.team_slug
      ? [{ label: person.team_name, path: `/teamhub/teams/${person.team_slug}` }]
      : []),
    { label: fullName },
  ];

  return (
    <div className="space-y-8">
      {/* Top Breadcrumbs & Back */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-neutral-200 dark:border-neutral-800">
        <Breadcrumbs items={breadcrumbItems} />
        <BackButton
          fallbackPath={
            person.team_slug
              ? `/teamhub/teams/${person.team_slug}`
              : '/teamhub'
          }
          label="Back to Team"
        />
      </div>

      {/* Main Profile Layout: Editorial Two-Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Column: Image, Quick Actions, Membership Status */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-sm text-center flex flex-col items-center">
            <PersonAvatar
              photoUrl={person.photo_url}
              name={fullName}
              size="2xl"
              className="mb-6 shadow-md ring-4 ring-orange-500/10"
            />

            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-neutral-100 tracking-tight">
              {fullName}
            </h1>

            <p className="text-sm font-semibold text-[#ea580c] dark:text-orange-400 mt-1 mb-4">
              {person.role || 'Team Member'}
            </p>

            <div className="mb-6 flex justify-center">
              <PersonMeta person={person} showCategory={true} />
            </div>

            {person.linkedin_url && (
              <div className="w-full pt-4 border-t border-neutral-100 dark:border-neutral-800 flex justify-center">
                <LinkedInButton
                  url={person.linkedin_url}
                  size="md"
                  variant="full"
                  className="w-full py-2.5"
                />
              </div>
            )}
          </Card>

          {/* Organizational Context Card */}
          <Card className="p-6 bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#ea580c]" />
              <span>Organizational Placement</span>
            </h3>

            <div className="space-y-3 text-sm">
              {person.team_name && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center gap-2.5">
                    <Layers className="w-4 h-4 text-[#ea580c]" />
                    <div>
                      <p className="text-xs text-neutral-500">Team</p>
                      <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                        {person.team_name}
                      </p>
                    </div>
                  </div>
                  {person.team_slug && (
                    <Link
                      to={`/teamhub/teams/${person.team_slug}`}
                      className="text-xs font-semibold text-[#ea580c] hover:underline flex items-center gap-1"
                    >
                      <span>View Team</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              )}

              {person.group_name && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-neutral-500" />
                    <div>
                      <p className="text-xs text-neutral-500">Sub-Group</p>
                      <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                        {person.group_name}
                      </p>
                    </div>
                  </div>
                  {person.team_slug && person.group_slug && (
                    <Link
                      to={`/teamhub/teams/${person.team_slug}/groups/${person.group_slug}`}
                      className="text-xs font-semibold text-[#ea580c] hover:underline flex items-center gap-1"
                    >
                      <span>View Group</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              )}

              <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <div>
                    <p className="text-xs text-neutral-500">Category Status</p>
                    <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                      {formatCategoryLabel(person.category)}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                  Verified
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Biography, Expertise & Responsibilities */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6 sm:p-8 bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight pb-3 border-b border-neutral-100 dark:border-neutral-800">
                Professional Overview & Biography
              </h2>
              <div className="prose dark:prose-invert max-w-none pt-4 text-sm sm:text-base text-neutral-700 dark:text-neutral-300 leading-relaxed space-y-4">
                {person.bio ? (
                  <p className="whitespace-pre-line">{person.bio}</p>
                ) : (
                  <p className="text-neutral-500 italic">
                    No detailed biography has been provided for this profile yet.
                  </p>
                )}
              </div>
            </div>

            <div className="pt-6 border-t border-neutral-100 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-100 dark:border-neutral-800">
                <p className="text-xs text-neutral-500 font-medium">TeamHub Record</p>
                <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mt-0.5">
                  BM Verified Profile
                </p>
              </div>
              <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-100 dark:border-neutral-800">
                <p className="text-xs text-neutral-500 font-medium flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Profile Updated</span>
                </p>
                <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mt-0.5">
                  {person.updated_at
                    ? new Date(person.updated_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'Current'}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
