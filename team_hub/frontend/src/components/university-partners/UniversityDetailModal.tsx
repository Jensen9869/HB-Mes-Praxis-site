import React from 'react';
import { X, ExternalLink, Users, Calendar, MapPin, Building2, CheckCircle2 } from 'lucide-react';
import type { UniversityPartner, UniversityCountry, UniversityRegion } from '../../types/universityPartner';
import { UniversityLogo } from './UniversityLogo';
import { formatStudentCount } from './formatStudentCount';

interface UniversityDetailModalProps {
  university: UniversityPartner | null;
  country?: UniversityCountry | null;
  region?: UniversityRegion | null;
  isOpen: boolean;
  onClose: () => void;
}

export const UniversityDetailModal: React.FC<UniversityDetailModalProps> = ({
  university,
  country,
  region,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !university) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-university-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="bg-slate-900 px-6 py-5 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-[#ea580c] text-white">
              <Building2 className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              University Partner Profile
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:ring-2 focus:ring-[#ea580c]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
          <div className="flex flex-col sm:flex-row items-start gap-5 pb-6 border-b border-slate-200">
            <UniversityLogo
              name={university.name}
              logoUrl={university.logo_url}
              size="lg"
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl"
            />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  {university.partnership_status.toUpperCase()}
                </span>
                {country && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    <MapPin className="w-3 h-3 text-slate-400" aria-hidden="true" />
                    {country.name} {region ? `(${region.name})` : ''}
                  </span>
                )}
              </div>

              <h2 id="modal-university-title" className="text-2xl font-bold text-slate-900 leading-tight">
                {university.name}
              </h2>

              {university.website_url && (
                <a
                  href={university.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0ea5e9] hover:text-sky-700 transition-colors focus:ring-2 focus:ring-[#ea580c] rounded"
                >
                  <span>Official University Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3.5">
              <div className="p-2.5 rounded-lg bg-orange-50 text-[#ea580c]">
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-900">
                  {formatStudentCount(university.student_count)}
                </p>
                <p className="text-xs font-medium text-slate-500">Enrolled Student Body</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3.5">
              <div className="p-2.5 rounded-lg bg-sky-50 text-[#0ea5e9]">
                <Calendar className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {university.partnership_start_date
                    ? new Date(university.partnership_start_date).toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Active Member'}
                </p>
                <p className="text-xs font-medium text-slate-500">Partnership Established</p>
              </div>
            </div>
          </div>

          {university.description && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-2">
                About the Institution
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/60 p-4 rounded-xl border border-slate-100">
                {university.description}
              </p>
            </div>
          )}
        </div>

        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 transition-colors focus:ring-2 focus:ring-[#ea580c]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
