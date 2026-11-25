import React from 'react';
import { MapPin, Building2, Users } from 'lucide-react';
import type { UniversityCountry, UniversityPartner } from '../../types/universityPartner';
import { UniversityCard } from './UniversityCard';
import { Grid } from './Grid';
import { formatStudentCount } from './formatStudentCount';

interface CountrySectionProps {
  country: UniversityCountry;
  universities: UniversityPartner[];
  onSelectUniversity?: (university: UniversityPartner) => void;
}

export const CountrySection: React.FC<CountrySectionProps> = ({
  country,
  universities,
  onSelectUniversity,
}) => {
  return (
    <section
      id={`country-section-${country.slug}`}
      className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs"
      aria-labelledby={`heading-country-${country.slug}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-sky-50 text-[#0ea5e9]">
              <MapPin className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3
              id={`heading-country-${country.slug}`}
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              {country.name}
            </h3>
            {country.iso2 && (
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                {country.iso2}
              </span>
            )}
          </div>
          {country.description && (
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed max-w-2xl">
              {country.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-slate-600 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200/60 self-start sm:self-auto">
          <div className="flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-slate-400" aria-hidden="true" />
            <span>
              <strong className="text-slate-900 font-semibold">
                {country.university_count}
              </strong>{' '}
              {country.university_count === 1 ? 'University' : 'Universities'}
            </span>
          </div>
          <span className="text-slate-300">&middot;</span>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-slate-400" aria-hidden="true" />
            <span>
              <strong className="text-slate-900 font-semibold">
                {formatStudentCount(country.student_count)}
              </strong>{' '}
              Students
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6">
        {universities.length > 0 ? (
          <Grid columns={3}>
            {universities.map((uni) => (
              <UniversityCard
                key={uni.id}
                university={uni}
                countryName={country.name}
                onSelect={onSelectUniversity}
              />
            ))}
          </Grid>
        ) : (
          <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <p className="text-sm font-medium text-slate-500">
              No university partners have been published for this country yet.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
