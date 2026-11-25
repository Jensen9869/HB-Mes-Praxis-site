import React from 'react';
import { ExternalLink, Users } from 'lucide-react';
import type { UniversityPartner } from '../../types/universityPartner';
import { UniversityLogo } from './UniversityLogo';
import { formatStudentCount } from './formatStudentCount';

interface UniversityCardProps {
  university: UniversityPartner;
  countryName?: string;
  onSelect?: (university: UniversityPartner) => void;
}

export const UniversityCard: React.FC<UniversityCardProps> = ({
  university,
  countryName,
  onSelect,
}) => {
  const getStatusBadge = () => {
    switch (university.partnership_status) {
      case 'active':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            Active
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
            Pending
          </span>
        );
      case 'ended':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
            Ended
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div
      id={`university-card-${university.slug}`}
      onClick={() => onSelect?.(university)}
      className="group relative flex flex-col justify-between p-5 bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 cursor-pointer"
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <UniversityLogo name={university.name} logoUrl={university.logo_url} size="md" />
          <div className="flex flex-col items-end gap-1.5">{getStatusBadge()}</div>
        </div>

        <h4 className="text-base font-bold text-slate-900 group-hover:text-[#0ea5e9] transition-colors line-clamp-2 leading-snug">
          {university.name}
        </h4>

        {countryName && (
          <p className="text-xs font-medium text-slate-500 mt-1">{countryName}</p>
        )}

        {university.description && (
          <p className="text-xs text-slate-600 line-clamp-2 mt-2.5 leading-relaxed">
            {university.description}
          </p>
        )}
      </div>

      <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 text-slate-700 font-medium">
          <Users className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          <span>{formatStudentCount(university.student_count)} Students</span>
        </div>

        {university.website_url && (
          <a
            href={university.website_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-slate-500 hover:text-[#ea580c] transition-colors p-1 -m-1 rounded focus:ring-2 focus:ring-[#ea580c]"
            title={`Visit ${university.name} official website`}
            aria-label={`Visit ${university.name} official website`}
          >
            <span className="sr-only">Website</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
};
