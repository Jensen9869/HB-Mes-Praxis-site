import React, { useState, useEffect } from 'react';
import { PersonFormData, PersonCategory } from '../../types/person';
import { Team } from '../../types/team';
import { Group } from '../../types/group';
import { ImageUpload } from './ImageUpload';
import { Button } from '../../components/ui/Button';
import { teamsApi } from '../../api/teams.api';
import { groupsApi } from '../../api/groups.api';
import { Check, AlertCircle, Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export interface PersonFormProps {
  initialData?: Partial<PersonFormData>;
  onSubmit: (data: PersonFormData) => Promise<void>;
  isEditing?: boolean;
}

export const PersonForm: React.FC<PersonFormProps> = ({
  initialData,
  onSubmit,
  isEditing = false,
}) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<PersonFormData>({
    first_name: initialData?.first_name || '',
    last_name: initialData?.last_name || '',
    team_id: initialData?.team_id || '',
    group_id: initialData?.group_id || '',
    role: initialData?.role || '',
    bio: initialData?.bio || '',
    photo_url: initialData?.photo_url || '',
    linkedin_url: initialData?.linkedin_url || '',
    category: (initialData?.category as PersonCategory) || 'associates',
    is_lead: initialData?.is_lead ?? false,
    is_active: initialData?.is_active ?? true,
    display_order: initialData?.display_order || 0,
    start_date: (initialData?.start_date as string) || '',
    expected_end_date: (initialData?.expected_end_date as string) || '',
  });

  const [teams, setTeams] = useState<Team[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load teams
  useEffect(() => {
    const loadTeams = async () => {
      try {
        const teamList = await teamsApi.getTeams();
        setTeams(teamList);
      } catch (err) {
        console.error('Failed to load teams', err);
      }
    };
    loadTeams();
  }, []);

  // Load groups when team changes
  useEffect(() => {
    const loadGroups = async () => {
      if (!formData.team_id) {
        setGroups([]);
        return;
      }
      try {
        const groupList = await groupsApi.getGroups({ team_id: formData.team_id });
        setGroups(groupList);
      } catch (err) {
        console.error('Failed to load groups', err);
      }
    };
    loadGroups();
  }, [formData.team_id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.first_name.trim()) {
      setError('First name is required.');
      return;
    }
    if (!formData.last_name.trim()) {
      setError('Last name is required.');
      return;
    }
    if (!formData.team_id) {
      setError('Please select a team assignment.');
      return;
    }
    if (
      formData.start_date &&
      formData.expected_end_date &&
      formData.expected_end_date < formData.start_date
    ) {
      setError('Expected Completion Date must not be earlier than Start Date.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      await onSubmit(formData);
      const fullName = `${formData.first_name.trim()} ${formData.last_name.trim()}`.trim();
      navigate('/admin/people', {
        state: {
          notification: {
            message: isEditing
              ? `Updated person "${fullName}".`
              : `Created new person "${fullName}".`,
            type: 'success',
          },
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save person.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 text-slate-900">
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Name Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            First Name <span className="text-[#ea580c]">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.first_name}
            onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
            placeholder="e.g. Tanki"
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Last Name <span className="text-[#ea580c]">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.last_name}
            onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
            placeholder="e.g. Rapulungoane"
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          />
        </div>
      </div>

      {/* Role */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          Role / Function <span className="text-[#ea580c]">*</span>
        </label>
        <input
          type="text"
          required
          value={formData.role}
          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
          placeholder="e.g. Full-Stack Developer, Project Lead, Systems Architect"
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        />
      </div>

      {/* Team & Group Relational Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Assigned Team <span className="text-[#ea580c]">*</span>
          </label>
          <select
            required
            value={formData.team_id}
            onChange={(e) => setFormData({ ...formData, team_id: e.target.value, group_id: '' })}
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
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
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Sub-Group
          </label>
          <select
            value={formData.group_id}
            onChange={(e) => setFormData({ ...formData, group_id: e.target.value })}
            disabled={!formData.team_id || groups.length === 0}
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c] disabled:opacity-50"
          >
            <option value="">-- No Sub-Group (General) --</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Classification */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          Organizational Category
        </label>
        <select
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value as PersonCategory })}
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        >
          <option value="associates">BM Associates (Active)</option>
          <option value="alumni">BM Alumni</option>
          <option value="partners">BM Partners</option>
          <option value="founders">BM Founders</option>
          <option value="employees">BM Employees (Internal only)</option>
        </select>
      </div>

      {/* Lifecycle Dates — internal admin fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Start Date
          </label>
          <input
            type="date"
            value={(formData.start_date as string) || ''}
            onChange={(e) => setFormData({ ...formData, start_date: e.target.value || null })}
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c] \[color-scheme:light\]"
          />
          <p className="text-[11px] text-slate-500 mt-1">Engagement start (internal).</p>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Expected Completion Date
          </label>
          <input
            type="date"
            value={(formData.expected_end_date as string) || ''}
            onChange={(e) => setFormData({ ...formData, expected_end_date: e.target.value || null })}
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c] \[color-scheme:light\]"
          />
          <p className="text-[11px] text-slate-500 mt-1">Used by Alumni scheduler.</p>
        </div>
      </div>

      {/* Image Upload Component */}
      <ImageUpload
        value={formData.photo_url}
        onChange={(url) => setFormData({ ...formData, photo_url: url })}
      />

      {/* Brief Bio */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          Brief Bio
        </label>
        <textarea
          rows={4}
          value={formData.bio}
          onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
          placeholder="Professional background, technical expertise, focus areas..."
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c] resize-y"
        />
      </div>

      {/* LinkedIn Profile URL */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          LinkedIn Profile URL
        </label>
        <input
          type="url"
          value={formData.linkedin_url}
          onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
          placeholder="https://linkedin.com/in/username"
          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
        />
      </div>

      {/* Switches / Options */}
      <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-6">
        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600">
          <input
            type="checkbox"
            checked={formData.is_lead}
            onChange={(e) => setFormData({ ...formData, is_lead: e.target.checked })}
            className="w-4 h-4 rounded text-[#ea580c] focus:ring-[#ea580c] bg-white border-slate-300"
          />
          <span>Project Lead Designation</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600">
          <input
            type="checkbox"
            checked={formData.is_active}
            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
            className="w-4 h-4 rounded text-[#ea580c] focus:ring-[#ea580c] bg-white border-slate-300"
          />
          <span>Active Member</span>
        </label>
      </div>

      {/* Actions */}
      <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/admin/people')}
          className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 hover:border-slate-400 rounded-lg transition-colors"
        >
          Cancel
        </button>

        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={submitting}
          icon={<Save className="w-4 h-4" />}
        >
          {submitting ? 'Saving...' : isEditing ? 'Update Person' : 'Create Person'}
        </Button>
      </div>
    </form>
  );
};

