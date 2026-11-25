import React from 'react';
import { ArrowRight, Building2, Users, MapPin } from 'lucide-react';
import type { UniversityCountry } from '../../types/universityPartner';
import { formatStudentCount } from './formatStudentCount';

interface CountryCardProps {
  country: UniversityCountry;
  onExplore: (slug: string) => void;
}

export const CountryCard: React.FC<CountryCardProps> = ({ country, onExplore }) => {
  return (
    <div
      id={`country-card-${country.slug}`}
      onClick={() => onExplore(country.slug)}
      className="group relative flex flex-col justify-between p-6 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 cursor-pointer"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0ea5e9]">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Country</span>
          </div>
          {country.iso2 && (
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200 uppercase">
              {country.iso2}
            </span>
          )}
        </div>

        <h3 className="text-xl font-bold text-slate-900 group-hover:text-[#ea580c] transition-colors">
          {country.name}
        </h3>

        {country.description && (
          <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {country.description}
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 py-3.5 px-4 bg-slate-50 rounded-xl border border-slate-100">
          <div className="text-center">
            <div className="flex items-center justify-center text-slate-400 mb-1">
              <Building2 className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-base font-bold text-slate-900">
              {country.university_count}
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              {country.university_count === 1 ? 'University' : 'Universities'}
            </p>
          </div>

          <div className="text-center border-l border-slate-200">
            <div className="flex items-center justify-center text-slate-400 mb-1">
              <Users className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-base font-bold text-slate-900">
              {formatStudentCount(country.student_count)}
            </p>
            <p className="text-[11px] font-medium text-slate-500">Students</p>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-slate-700 group-hover:text-[#ea580c] transition-colors">
        <span>View Universities</span>
        <ArrowRight
          className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"
          aria-hidden="true"
        />
      </div>
    </div>
  );
};
