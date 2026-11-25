import React, { useState, useEffect } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import type { UniversityPartner, UniversityCountry, UniversityRegion } from '../../types/universityPartner';
import { universityPartnersApi } from '../../api/universityPartners.api';
import { UniversityPartnerForm } from '../components/UniversityPartnerForm';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Handshake, PlusCircle, Edit2, ToggleLeft, ToggleRight, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';

export const UniversityPartnersPage: React.FC = () => {
  usePageTitle('University Partners');
  const [universities, setUniversities] = useState<UniversityPartner[]>([]);
  const [regions, setRegions] = useState<UniversityRegion[]>([]);
  const [countries, setCountries] = useState<UniversityCountry[]>([]);
  const [selectedRegionFilter, setSelectedRegionFilter] = useState('');
  const [selectedCountryFilter, setSelectedCountryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUniversity, setEditingUniversity] = useState<UniversityPartner | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (selectedRegionFilter) params.region = selectedRegionFilter;
      if (selectedCountryFilter) params.country = selectedCountryFilter;
      const [uniRes, regionsRes, countriesRes] = await Promise.all([
        universityPartnersApi.getUniversities(params),
        universityPartnersApi.getRegions(),
        universityPartnersApi.getCountries(),
      ]);
      setUniversities(uniRes);
      setRegions(regionsRes);
      setCountries(countriesRes);
    } catch (err) {
      console.error('Failed to load universities', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedRegionFilter, selectedCountryFilter]);

  const handleOpenCreate = () => {
    setEditingUniversity(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (uni: UniversityPartner) => {
    setEditingUniversity(uni);
    setModalOpen(true);
  };

  const handleSubmit = async (data: Partial<UniversityPartner>) => {
    try {
      if (editingUniversity) {
        await universityPartnersApi.updateUniversity(String(editingUniversity.id), data);
        setNotification({ message: `Updated university "${data.name || editingUniversity.name}".`, type: 'success' });
      } else {
        await universityPartnersApi.createUniversity(data);
        setNotification({ message: `Created new university "${data.name}".`, type: 'success' });
      }
      setModalOpen(false);
      setTimeout(() => setNotification(null), 4000);
      loadData();
    } catch (err) {
      setNotification({
        message: err instanceof Error ? err.message : 'Operation failed.',
        type: 'error',
      });
    }
  };

  const handleToggleActive = async (uni: UniversityPartner) => {
    try {
      if (uni.is_active) {
        await universityPartnersApi.deactivateUniversity(String(uni.id));
        setNotification({ message: `Deactivated university "${uni.name}".`, type: 'success' });
      } else {
        await universityPartnersApi.activateUniversity(String(uni.id));
        setNotification({ message: `Activated university "${uni.name}".`, type: 'success' });
      }
      setTimeout(() => setNotification(null), 4000);
      loadData();
    } catch (err) {
      setNotification({
        message: err instanceof Error ? err.message : 'Operation failed.',
        type: 'error',
      });
    }
  };

  const handleTogglePublish = async (uni: UniversityPartner) => {
    try {
      if (uni.public_visible) {
        await universityPartnersApi.unpublishUniversity(String(uni.id));
        setNotification({ message: `Unpublished university "${uni.name}".`, type: 'success' });
      } else {
        await universityPartnersApi.publishUniversity(String(uni.id));
        setNotification({ message: `Published university "${uni.name}".`, type: 'success' });
      }
      setTimeout(() => setNotification(null), 4000);
      loadData();
    } catch (err) {
      setNotification({
        message: err instanceof Error ? err.message : 'Operation failed.',
        type: 'error',
      });
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-emerald-100 text-emerald-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'ended': return 'bg-slate-100 text-slate-500';
      default: return 'bg-slate-100 text-slate-500';
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            University Partners
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage university partnerships across regions and countries.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedRegionFilter}
            onChange={(e) => {
              setSelectedRegionFilter(e.target.value);
              setSelectedCountryFilter('');
            }}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          >
            <option value="">All Regions</option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>

          <select
            value={selectedCountryFilter}
            onChange={(e) => setSelectedCountryFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          >
            <option value="">All Countries</option>
            {countries
              .filter((c) => !selectedRegionFilter || String(c.region_id) === selectedRegionFilter)
              .map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
          </select>

          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenCreate}
            icon={<PlusCircle className="w-4 h-4" />}
          >
            Add University
          </Button>
        </div>
      </div>

      {notification && (
        <div
          className={`p-3.5 text-xs rounded-xl flex items-center gap-2.5 ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
              : 'bg-red-500/10 border border-red-500/30 text-red-400'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">Loading universities...</div>
      ) : universities.length === 0 ? (
        <div className="text-center py-12 text-slate-500 text-sm">No universities found. Create your first partnership to get started.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {universities.map((uni) => (
            <div
              key={uni.id}
              className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center">
                    <Handshake className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(uni)}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
                      title="Edit University"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleTogglePublish(uni)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        uni.public_visible
                          ? 'bg-sky-500/10 border-sky-500/30 text-sky-500 hover:bg-sky-500/20'
                          : 'bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-200'
                      }`}
                      title={uni.public_visible ? 'Unpublish' : 'Publish'}
                    >
                      {uni.public_visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => handleToggleActive(uni)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        uni.is_active
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20'
                          : 'bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-200'
                      }`}
                      title={uni.is_active ? 'Deactivate' : 'Activate'}
                    >
                      {uni.is_active ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#ea580c] tracking-wider">
                    {uni.region_name} &middot; {uni.country_name}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">{uni.name}</h3>
                  {uni.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {uni.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${statusColor(uni.partnership_status)}`}>
                  {uni.partnership_status}
                </span>
                {uni.student_count != null && (
                  <span>{uni.student_count.toLocaleString()} students</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUniversity ? `Edit ${editingUniversity.name}` : 'Create New University Partnership'}
      >
        <UniversityPartnerForm
          initialData={editingUniversity || undefined}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
};
