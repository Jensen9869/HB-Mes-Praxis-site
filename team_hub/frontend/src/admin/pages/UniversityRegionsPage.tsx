import React, { useState, useEffect } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import type { UniversityRegion } from '../../types/universityPartner';
import { universityPartnersApi } from '../../api/universityPartners.api';
import { UniversityRegionForm } from '../components/UniversityRegionForm';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Globe, PlusCircle, Edit2, ToggleLeft, ToggleRight, AlertCircle, CheckCircle2 } from 'lucide-react';

export const UniversityRegionsPage: React.FC = () => {
  usePageTitle('University Regions');
  const [regions, setRegions] = useState<UniversityRegion[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRegion, setEditingRegion] = useState<UniversityRegion | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await universityPartnersApi.getRegions();
      setRegions(data);
    } catch (err) {
      console.error('Failed to load regions', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreate = () => {
    setEditingRegion(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (region: UniversityRegion) => {
    setEditingRegion(region);
    setModalOpen(true);
  };

  const handleSubmit = async (data: Partial<UniversityRegion>) => {
    try {
      if (editingRegion) {
        await universityPartnersApi.updateRegion(String(editingRegion.id), data);
        setNotification({ message: `Updated region "${data.name || editingRegion.name}".`, type: 'success' });
      } else {
        await universityPartnersApi.createRegion(data);
        setNotification({ message: `Created new region "${data.name}".`, type: 'success' });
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

  const handleToggleActive = async (region: UniversityRegion) => {
    try {
      if (region.is_active) {
        await universityPartnersApi.deactivateRegion(String(region.id));
        setNotification({ message: `Deactivated region "${region.name}".`, type: 'success' });
      } else {
        await universityPartnersApi.activateRegion(String(region.id));
        setNotification({ message: `Activated region "${region.name}".`, type: 'success' });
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
            University Regions
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage geographic regions for university partnerships.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={handleOpenCreate}
          icon={<PlusCircle className="w-4 h-4" />}
        >
          Add Region
        </Button>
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
        <div className="text-center py-12 text-slate-500 text-sm">Loading regions...</div>
      ) : regions.length === 0 ? (
        <div className="text-center py-12 text-slate-500 text-sm">No regions found. Create your first region to get started.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {regions.map((region) => (
            <div
              key={region.id}
              className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(region)}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
                      title="Edit Region"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleToggleActive(region)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        region.is_active
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20'
                          : 'bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-200'
                      }`}
                      title={region.is_active ? 'Deactivate' : 'Activate'}
                    >
                      {region.is_active ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{region.name}</h3>
                  {region.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {region.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>{region.country_count} Countries</span>
                <span>{region.university_count} Universities</span>
                {!region.public_visible && (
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
        title={editingRegion ? `Edit ${editingRegion.name}` : 'Create New Region'}
      >
        <UniversityRegionForm
          initialData={editingRegion || undefined}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
};
