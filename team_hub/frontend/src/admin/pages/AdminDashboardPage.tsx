import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle';
import { peopleApi } from '../../api/people.api';
import { universityPartnersApi } from '../../api/universityPartners.api';
import { DashboardStats } from '../../types/api';
import type { UniversityRegion } from '../../types/universityPartner';
import { Button } from '../../components/ui/Button';
import { 
  Users, 
  Layers, 
  FolderTree, 
  UserCheck, 
  Award, 
  Sparkles, 
  PlusCircle, 
  ArrowRight,
  Database,
  CheckCircle2,
  RefreshCw,
  Globe,
  MapPin,
  GraduationCap,
  Handshake,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  usePageTitle('Dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [uniRegions, setUniRegions] = useState<UniversityRegion[]>([]);
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    setLoading(true);
    try {
      const [statsData, regionsData] = await Promise.all([
        peopleApi.getStats(),
        universityPartnersApi.getRegions(),
      ]);
      setStats(statsData);
      setUniRegions(regionsData);
    } catch (err) {
      console.error('Failed to load dashboard metrics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            BM TeamHub Administration
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage teams, member records, organizational categories, and database synchronization.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadStats}
            className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:text-sky-700 hover:bg-sky-50 border border-slate-200 transition-colors"
            title="Refresh Metrics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link to="/admin/people/new">
            <Button variant="primary" size="sm" icon={<PlusCircle className="w-4 h-4" />}>
              Add New Person
            </Button>
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Members
            </span>
            <Users className="w-4 h-4 text-[#ea580c]" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {stats?.totalPeople ?? '—'}
          </p>
          <p className="text-[11px] text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>{stats?.activeMembers ?? 0} active members</span>
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Teams
            </span>
            <Layers className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {stats?.totalTeams ?? '—'}
          </p>
          <p className="text-[11px] text-slate-500">
            Across 9 core operational divisions
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Sub-Groups
            </span>
            <FolderTree className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {stats?.totalGroups ?? '—'}
          </p>
          <p className="text-[11px] text-slate-500">
            Modular team subdivisions
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Associates
            </span>
            <Award className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {stats?.totalAssociates ?? '—'}
          </p>
          <p className="text-[11px] text-slate-500">
            Active contributing associates
          </p>
        </div>
      </div>

      {/* University Partners Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Regions
            </span>
            <Globe className="w-4 h-4 text-[#ea580c]" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {uniRegions.length || '—'}
          </p>
          <p className="text-[11px] text-slate-500">
            Geographic groupings
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Countries
            </span>
            <MapPin className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {uniRegions.reduce((sum, r) => sum + r.country_count, 0) || '—'}
          </p>
          <p className="text-[11px] text-slate-500">
            Across all regions
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              University Partners
            </span>
            <GraduationCap className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {uniRegions.reduce((sum, r) => sum + r.university_count, 0) || '—'}
          </p>
          <p className="text-[11px] text-slate-500">
            Partner institutions
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Students Impacted
            </span>
            <Handshake className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {uniRegions.reduce((sum, r) => sum + (r.student_count ?? 0), 0).toLocaleString() || '—'}
          </p>
          <p className="text-[11px] text-slate-500">
            Across all partners
          </p>
        </div>
      </div>

      {/* Quick Navigation Panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Members</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              View, edit, filter, and manage individual member profiles, bios, and LinkedIn profiles.
            </p>
          </div>
          <Link
            to="/admin/people"
            className="text-xs font-semibold text-[#ea580c] hover:underline flex items-center gap-1 pt-2"
          >
            <span>Manage People Records</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Teams &amp; Leads</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Configure team metadata, banner imagery, capabilities tags, and project lead designations.
            </p>
          </div>
          <Link
            to="/admin/teams"
            className="text-xs font-semibold text-sky-600 hover:underline flex items-center gap-1 pt-2"
          >
            <span>Configure Teams</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center">
              <FolderTree className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Sub-Groups</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Manage dynamic group entities (such as Group A &amp; Group B) and member assignments.
            </p>
          </div>
          <Link
            to="/admin/groups"
            className="text-xs font-semibold text-sky-600 hover:underline flex items-center gap-1 pt-2"
          >
            <span>Configure Groups</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* University Partner Navigation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Regions</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Manage geographic regions for university partnerships across continents.
            </p>
          </div>
          <Link
            to="/admin/university-regions"
            className="text-xs font-semibold text-[#ea580c] hover:underline flex items-center gap-1 pt-2"
          >
            <span>Manage Regions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Countries</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Configure countries within regions for university partnership locations.
            </p>
          </div>
          <Link
            to="/admin/university-countries"
            className="text-xs font-semibold text-sky-600 hover:underline flex items-center gap-1 pt-2"
          >
            <span>Manage Countries</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">University Partners</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Manage university partnerships, student counts, and collaboration agreements.
            </p>
          </div>
          <Link
            to="/admin/university-partners"
            className="text-xs font-semibold text-sky-600 hover:underline flex items-center gap-1 pt-2"
          >
            <span>Manage University Partners</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
