import React from 'react';
import { Globe2, Building2, Users, Map } from 'lucide-react';
import { formatStudentCount } from './formatStudentCount';

interface StatsProps {
  countryCount: number;
  universityCount: number;
  studentCount: number;
  regionCount?: number;
  className?: string;
}

export const Stats: React.FC<StatsProps> = ({
  countryCount,
  universityCount,
  studentCount,
  regionCount,
  className = '',
}) => {
  const stats = [
    ...(regionCount !== undefined && regionCount > 0
      ? [
          {
            label: 'Regions',
            value: regionCount,
            icon: Globe2,
            accentColor: 'text-[#ea580c]',
            bgColor: 'bg-orange-50',
          },
        ]
      : []),
    {
      label: 'Partner Countries',
      value: countryCount,
      icon: Map,
      accentColor: 'text-[#0ea5e9]',
      bgColor: 'bg-sky-50',
    },
    {
      label: 'Universities',
      value: universityCount,
      icon: Building2,
      accentColor: 'text-[#ea580c]',
      bgColor: 'bg-orange-50',
    },
    {
      label: 'Students Impacted',
      value: formatStudentCount(studentCount),
      icon: Users,
      accentColor: 'text-slate-700',
      bgColor: 'bg-slate-100',
    },
  ];

  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${stats.length} gap-4 ${className}`}
    >
      {stats.map((stat, idx) => {
        const IconComponent = stat.icon;
        return (
          <div
            key={idx}
            className="flex items-center gap-4 p-5 bg-white rounded-xl border border-slate-200 shadow-xs transition-shadow hover:shadow-sm"
          >
            <div className={`p-3 rounded-lg ${stat.bgColor} ${stat.accentColor} shrink-0`}>
              <IconComponent className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-2xl font-bold tracking-tight text-slate-900">{stat.value}</p>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-0.5">
                {stat.label}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
