import React, { useState, useEffect } from 'react';
import type { UniversityPartner, UniversityCountry } from '../../types/universityPartner';
import { universityPartnersApi } from '../../api/universityPartners.api';
import { Button } from '../../components/ui/Button';
import { Save, AlertCircle } from 'lucide-react';

export interface UniversityPartnerFormProps {
  initialData?: Partial<UniversityPartner>;
  onSubmit: (data: Partial<UniversityPartner>) => Promise<void>;
  onCancel: () => void;
}

export const UniversityPartnerForm: React.FC<UniversityPartnerFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<Partial<UniversityPartner>>({
    country_id: initialData?.country_id || 0,
    name: initialData?.name || '',
    logo_url: initialData?.logo_url || '',
    website_url: initialData?.website_url || '',
    description: initialData?.description || '',
    student_count: initialData?.student_count ?? null,
    partnership_status: initialData?.partnership_status || 'active',
    partnership_start_date: initialData?.partnership_start_date || '',
    partnership_end_date: initialData?.partnership_end_date || '',
    display_order: initialData?.display_order ?? 0,
    is_active: initialData?.is_active ?? true,
    public_visible: initialData?.public_visible ?? true,
  });

  const [countries, setCountries] = useState<UniversityCountry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    universityPartnersApi.getCountries().then(setCountries).catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      setError('University name is required');
      return;
    }
    if (!formData.country_id) {
      setError('Parent country is required');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save university');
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
          Parent Country <span className="text-[#ea580c]">*</span>
        </label>
        <select
          required
          value={formData.country_id || ''}
          onChange={(e) => setFormData({ ...formData, country_id: Number(e.target.value) })}
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        >
          <option value="">-- Select Country --</option>
          {countries.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.region_name})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          University Name <span className="text-[#ea580c]">*</span>
        </label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g. University of Cape Town"
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Logo URL
          </label>
          <input
            type="text"
            value={formData.logo_url || ''}
            onChange={(e) => setFormData({ ...formData, logo_url: e.target.value || null })}
            placeholder="https://..."
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          />
        </div>
        <div>
          <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Website URL
          </label>
          <input
            type="url"
            value={formData.website_url || ''}
            onChange={(e) => setFormData({ ...formData, website_url: e.target.value || null })}
            placeholder="https://www.example.ac.za"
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
          placeholder="About this university partnership..."
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Student Count
          </label>
          <input
            type="number"
            min={0}
            value={formData.student_count ?? ''}
            onChange={(e) => setFormData({ ...formData, student_count: e.target.value ? Number(e.target.value) : null })}
            placeholder="e.g. 25000"
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          />
        </div>
        <div>
          <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Partnership Status
          </label>
          <select
            value={formData.partnership_status}
            onChange={(e) => setFormData({ ...formData, partnership_status: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          >
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="ended">Ended</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Partnership Start Date
          </label>
          <input
            type="date"
            value={formData.partnership_start_date || ''}
            onChange={(e) => setFormData({ ...formData, partnership_start_date: e.target.value || null })}
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          />
        </div>
        <div>
          <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Partnership End Date
          </label>
          <input
            type="date"
            value={formData.partnership_end_date || ''}
            onChange={(e) => setFormData({ ...formData, partnership_end_date: e.target.value || null })}
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          />
        </div>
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
          {submitting ? 'Saving...' : initialData?.id ? 'Update University' : 'Create University'}
        </Button>
      </div>
    </form>
  );
};
