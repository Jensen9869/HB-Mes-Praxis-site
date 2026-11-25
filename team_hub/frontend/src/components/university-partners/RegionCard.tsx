import React from 'react';
import { ArrowRight, Map, Building2, Users } from 'lucide-react';
import type { UniversityRegion } from '../../types/universityPartner';
import { formatStudentCount } from './formatStudentCount';

interface RegionCardProps {
  region: UniversityRegion;
  onExplore: (slug: string) => void;
}

export const RegionCard: React.FC<RegionCardProps> = ({ region, onExplore }) => {
  return (
    <div
      id={`region-card-${region.slug}`}
      onClick={() => onExplore(region.slug)}
      className="group relative flex flex-col justify-between p-6 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 cursor-pointer"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#ea580c]">
            Region Directory
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-500" title="Active partnership region" />
        </div>

        <h3 className="text-xl font-bold text-slate-900 group-hover:text-[#0ea5e9] transition-colors">
          {region.name}
        </h3>

        {region.description && (
          <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {region.description}
          </p>
        )}

        <div className="mt-6 grid grid-cols-3 gap-2 py-4 px-3 bg-slate-50 rounded-xl border border-slate-100">
          <div className="text-center">
            <div className="flex items-center justify-center text-slate-400 mb-1">
              <Map className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-base font-bold text-slate-900">{region.country_count}</p>
            <p className="text-[11px] font-medium text-slate-500">Countries</p>
          </div>

          <div className="text-center border-x border-slate-200">
            <div className="flex items-center justify-center text-slate-400 mb-1">
              <Building2 className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-base font-bold text-slate-900">{region.university_count}</p>
            <p className="text-[11px] font-medium text-slate-500">Universities</p>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center text-slate-400 mb-1">
              <Users className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-base font-bold text-slate-900">
              {formatStudentCount(region.student_count)}
            </p>
            <p className="text-[11px] font-medium text-slate-500">Students</p>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-slate-700 group-hover:text-[#ea580c] transition-colors">
        <span>Explore Partner Universities</span>
        <ArrowRight
          className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"
          aria-hidden="true"
        />
      </div>
    </div>
  );
};
