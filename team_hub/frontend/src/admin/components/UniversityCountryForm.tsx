import React, { useState, useEffect } from 'react';
import type { UniversityCountry, UniversityRegion } from '../../types/universityPartner';
import { universityPartnersApi } from '../../api/universityPartners.api';
import { Button } from '../../components/ui/Button';
import { Save, AlertCircle } from 'lucide-react';

export interface UniversityCountryFormProps {
  initialData?: Partial<UniversityCountry>;
  onSubmit: (data: Partial<UniversityCountry>) => Promise<void>;
  onCancel: () => void;
}

export const UniversityCountryForm: React.FC<UniversityCountryFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<Partial<UniversityCountry>>({
    region_id: initialData?.region_id || 0,
    name: initialData?.name || '',
    iso2: initialData?.iso2 || '',
    iso3: initialData?.iso3 || '',
    description: initialData?.description || '',
    display_order: initialData?.display_order ?? 0,
    is_active: initialData?.is_active ?? true,
    public_visible: initialData?.public_visible ?? true,
  });

  const [regions, setRegions] = useState<UniversityRegion[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    universityPartnersApi.getRegions().then(setRegions).catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      setError('Country name is required');
      return;
    }
    if (!formData.region_id) {
      setError('Parent region is required');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save country');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-slate-900">
      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          Parent Region <span className="text-[#ea580c]">*</span>
        </label>
        <select
          required
          value={formData.region_id || ''}
          onChange={(e) => setFormData({ ...formData, region_id: Number(e.target.value) })}
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        >
          <option value="">-- Select Region --</option>
          {regions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          Country Name <span className="text-[#ea580c]">*</span>
        </label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g. South Africa, Kenya, Nigeria"
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            ISO2 Code
          </label>
          <input
            type="text"
            maxLength={2}
            value={formData.iso2 || ''}
            onChange={(e) => setFormData({ ...formData, iso2: e.target.value || null })}
            placeholder="ZA"
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          />
        </div>
        <div>
          <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            ISO3 Code
          </label>
          <input
            type="text"
            maxLength={3}
            value={formData.iso3 || ''}
            onChange={(e) => setFormData({ ...formData, iso3: e.target.value || null })}
            placeholder="ZAF"
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          />
        </div>
      </div>

      <div>
        <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          Description
        </label>
        <textarea
          rows={2}
          value={formData.description || ''}
          onChange={(e) => setFormData({ ...formData, description: e.target.value || null })}
          placeholder="Optional description..."
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        />
      </div>

      <div>
        <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          Display Order
        </label>
        <input
          type="number"
          min={0}
          value={formData.display_order}
          onChange={(e) => setFormData({ ...formData, display_order: Number(e.target.value) })}
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        />
      </div>

      <div className="flex items-center gap-6">
        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600">
          <input
            type="checkbox"
            checked={formData.is_active ?? true}
            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
            className="w-4 h-4 rounded text-[#ea580c] focus:ring-[#ea580c] bg-white border-slate-300"
          />
          <span>Active</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600">
          <input
            type="checkbox"
            checked={formData.public_visible ?? true}
            onChange={(e) => setFormData({ ...formData, public_visible: e.target.checked })}
            className="w-4 h-4 rounded text-[#ea580c] focus:ring-[#ea580c] bg-white border-slate-300"
          />
          <span>Public Visible</span>
        </label>
      </div>

      <div className="pt-2 flex items-center justify-between border-t border-slate-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 hover:border-slate-400 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={submitting}
          icon={<Save className="w-3.5 h-3.5" />}
        >
          {submitting ? 'Saving...' : initialData?.id ? 'Update Country' : 'Create Country'}
        </Button>
      </div>
    </form>
  );
};
