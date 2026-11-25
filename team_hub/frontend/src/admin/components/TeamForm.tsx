import React, { useState, useEffect } from 'react';
import { Team } from '../../types/team';
import { Person } from '../../types/person';
import { Button } from '../../components/ui/Button';
import { Save, AlertCircle } from 'lucide-react';
import { peopleApi } from '../../api/people.api';
import { ImageUpload } from './ImageUpload';

export interface TeamFormProps {
  initialData?: Partial<Team>;
  onSubmit: (data: Partial<Team>) => Promise<void>;
  onCancel: () => void;
}

export const TeamForm: React.FC<TeamFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<Partial<Team>>({
    name: initialData?.name || '',
    description: initialData?.description || '',
    photo_url: initialData?.photo_url || '',
    project_lead_id: initialData?.project_lead_id || '',
    capabilities: initialData?.capabilities || [],
    is_active: initialData?.is_active ?? true,
    display_order: initialData?.display_order || 0,
  });

  const [capabilitiesStr, setCapabilitiesStr] = useState(
    (initialData?.capabilities || []).join(', ')
  );
  const [people, setPeople] = useState<Person[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    peopleApi
      .getPeople({ is_active: true })
      .then(setPeople)
      .catch((err) => console.error('Failed to load people for project lead selection', err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      setError('Team name is required');
      return;
    }

    const caps = capabilitiesStr
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        ...formData,
        project_lead_id: formData.project_lead_id ? String(formData.project_lead_id) : undefined,
        capabilities: caps,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save team');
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
          Team Name <span className="text-[#ea580c]">*</span>
        </label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g. Web Development"
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        />
      </div>

      <div>
        <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          Description
        </label>
        <textarea
          rows={3}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Team mission and responsibilities..."
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        />
      </div>

      <ImageUpload
        value={formData.photo_url}
        onChange={(url) => setFormData({ ...formData, photo_url: url })}
        label="Team Banner / Imagery"
        hint="Supports PNG, JPG, or WebP up to 15MB. Shown on the team card and header."
      />

      <div>
        <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          Project Lead
        </label>
        <select
          value={String(formData.project_lead_id || '')}
          onChange={(e) =>
            setFormData({ ...formData, project_lead_id: e.target.value || undefined })
          }
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        >
          <option value="">-- No Project Lead --</option>
          {people.map((person) => (
            <option key={person.id} value={String(person.id)}>
              {person.first_name} {person.last_name}
              {person.team_name ? ` — ${person.team_name}` : ''}
            </option>
          ))}
        </select>
        <p className="text-[11px] text-slate-500 mt-1">
          Select the person who leads this team.
        </p>
      </div>

      <div>
        <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          Capabilities (comma-separated)
        </label>
        <input
          type="text"
          value={capabilitiesStr}
          onChange={(e) => setCapabilitiesStr(e.target.value)}
          placeholder="Frontend Architecture, Cloud Services, API Design"
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        />
      </div>

      <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600 pt-1">
        <input
          type="checkbox"
          checked={formData.is_active ?? true}
          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
          className="w-4 h-4 rounded text-[#ea580c] focus:ring-[#ea580c] bg-white border-slate-300"
        />
        <span>Active Member</span>
      </label>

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
          {submitting ? 'Saving...' : 'Save Team'}
        </Button>
      </div>
    </form>
  );
};
