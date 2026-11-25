import React, { useState, useEffect } from 'react';
import { Group } from '../../types/group';
import { Team } from '../../types/team';
import { teamsApi } from '../../api/teams.api';
import { Button } from '../../components/ui/Button';
import { Save, AlertCircle } from 'lucide-react';

export interface GroupFormProps {
  initialData?: Partial<Group>;
  onSubmit: (data: Partial<Group>) => Promise<void>;
  onCancel: () => void;
}

export const GroupForm: React.FC<GroupFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<Partial<Group>>({
    name: initialData?.name || '',
    team_id: initialData?.team_id || '',
    description: initialData?.description || '',
    is_active: initialData?.is_active ?? true,
    display_order: initialData?.display_order || 0,
  });

  const [teams, setTeams] = useState<Team[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    teamsApi.getTeams().then(setTeams).catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      setError('Group name is required');
      return;
    }
    if (!formData.team_id) {
      setError('Team assignment is required');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save group');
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
          Group Name <span className="text-[#ea580c]">*</span>
        </label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g. Group A, SecOps, Core Protocols"
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        />
      </div>

      <div>
        <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          Parent Team <span className="text-[#ea580c]">*</span>
        </label>
        <select
          required
          value={formData.team_id}
          onChange={(e) => setFormData({ ...formData, team_id: e.target.value })}
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        >
          <option value="">-- Select Team --</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          Description
        </label>
        <textarea
          rows={2}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Specific sub-group scope or focus..."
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
          {submitting ? 'Saving...' : 'Save Group'}
        </Button>
      </div>
    </form>
  );
};

