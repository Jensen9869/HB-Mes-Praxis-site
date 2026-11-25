import React, { useState, useEffect } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import type { UniversityCountry, UniversityRegion } from '../../types/universityPartner';
import { universityPartnersApi } from '../../api/universityPartners.api';
import { UniversityCountryForm } from '../components/UniversityCountryForm';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { MapPin, PlusCircle, Edit2, ToggleLeft, ToggleRight, AlertCircle, CheckCircle2 } from 'lucide-react';

export const UniversityCountriesPage: React.FC = () => {
  usePageTitle('University Countries');
  const [countries, setCountries] = useState<UniversityCountry[]>([]);
  const [regions, setRegions] = useState<UniversityRegion[]>([]);
  const [selectedRegionFilter, setSelectedRegionFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState<UniversityCountry | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (selectedRegionFilter) params.region = selectedRegionFilter;
      const [countriesRes, regionsRes] = await Promise.all([
        universityPartnersApi.getCountries(params),
        universityPartnersApi.getRegions(),
      ]);
      setCountries(countriesRes);
      setRegions(regionsRes);
    } catch (err) {
      console.error('Failed to load countries', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedRegionFilter]);

  const handleOpenCreate = () => {
    setEditingCountry(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (country: UniversityCountry) => {
    setEditingCountry(country);
    setModalOpen(true);
  };

  const handleSubmit = async (data: Partial<UniversityCountry>) => {
    try {
      if (editingCountry) {
        await universityPartnersApi.updateCountry(String(editingCountry.id), data);
        setNotification({ message: `Updated country "${data.name || editingCountry.name}".`, type: 'success' });
      } else {
        await universityPartnersApi.createCountry(data);
        setNotification({ message: `Created new country "${data.name}".`, type: 'success' });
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

  const handleToggleActive = async (country: UniversityCountry) => {
    try {
      if (country.is_active) {
        await universityPartnersApi.deactivateCountry(String(country.id));
        setNotification({ message: `Deactivated country "${country.name}".`, type: 'success' });
      } else {
        await universityPartnersApi.activateCountry(String(country.id));
        setNotification({ message: `Activated country "${country.name}".`, type: 'success' });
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

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            University Countries
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage countries within regions for university partnerships.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedRegionFilter}
            onChange={(e) => setSelectedRegionFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          >
            <option value="">All Regions</option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenCreate}
            icon={<PlusCircle className="w-4 h-4" />}
          >
            Add Country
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
        <div className="text-center py-12 text-slate-500 text-sm">Loading countries...</div>
      ) : countries.length === 0 ? (
        <div className="text-center py-12 text-slate-500 text-sm">No countries found. Create your first country to get started.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {countries.map((country) => (
            <div
              key={country.id}
              className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(country)}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
                      title="Edit Country"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleToggleActive(country)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        country.is_active
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20'
                          : 'bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-200'
                      }`}
                      title={country.is_active ? 'Deactivate' : 'Activate'}
                    >
                      {country.is_active ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#ea580c] tracking-wider">
                    {country.region_name || 'Region'}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">{country.name}</h3>
                  {(country.iso2 || country.iso3) && (
                    <p className="text-xs text-slate-400 mt-0.5">{country.iso2}{country.iso3 ? ` / ${country.iso3}` : ''}</p>
                  )}
                  {country.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {country.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>{country.university_count} Universities</span>
                {!country.public_visible && (
                  <span className="text-[10px] px-1.5 py-0.5 bg-yellow-100 text-yellow-700 rounded">Hidden</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCountry ? `Edit ${editingCountry.name}` : 'Create New Country'}
      >
        <UniversityCountryForm
          initialData={editingCountry || undefined}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
};
