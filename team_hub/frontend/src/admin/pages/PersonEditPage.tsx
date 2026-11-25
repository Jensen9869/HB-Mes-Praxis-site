import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle';
import { PersonForm } from '../components/PersonForm';
import { peopleApi } from '../../api/people.api';
import { usePerson } from '../../hooks/usePerson';
import { PersonFormData } from '../../types/person';
import { Spinner } from '../../components/ui/Spinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { teamsApi } from '../../api/teams.api';
import { groupsApi } from '../../api/groups.api';
import { Team } from '../../types/team';
import { Group } from '../../types/group';

export const PersonEditPage: React.FC = () => {
  usePageTitle('Edit Person');
  const { id } = useParams<{ id: string }>();
  const { data: person, loading, error, refetch } = usePerson(id);
  const [showRestore, setShowRestore] = useState(false);
  const [restoreTeams, setRestoreTeams] = useState<Team[]>([]);
  const [restoreGroups, setRestoreGroups] = useState<Group[]>([]);
  const [restoreForm, setRestoreForm] = useState({
    team_id: '',
    group_id: '',
    category: 'associates' as string,
    start_date: '',
    expected_end_date: '',
  });
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [restoreSuccess, setRestoreSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (showRestore) {
      teamsApi.getTeams().then(setRestoreTeams).catch(() => {});
    }
  }, [showRestore]);

  useEffect(() => {
    if (!restoreForm.team_id) {
      setRestoreGroups([]);
      return;
    }
    groupsApi
      .getGroups({ team_id: restoreForm.team_id })
      .then(setRestoreGroups)
      .catch(() => setRestoreGroups([]));
  }, [restoreForm.team_id]);

  if (loading) {
    return <Spinner label="Loading person details..." className="py-12" />;
  }

  if (error || !person) {
    return (
      <ErrorState
        title="Person Not Found"
        message={error || 'The requested person could not be found.'}
        onRetry={refetch}
      />
    );
  }

  const handleSubmit = async (data: PersonFormData) => {
    if (!id) return;
    await peopleApi.updatePerson(id, data);
  };

  const isAlumni = person.category === 'alumni';

  const handleRestore = async () => {
    if (!id) return;
    if (!restoreForm.team_id) {
      setRestoreError('Team is required.');
      return;
    }
    if (!restoreForm.category) {
      setRestoreError('Category is required.');
      return;
    }
    if (
      restoreForm.start_date &&
      restoreForm.expected_end_date &&
      restoreForm.expected_end_date < restoreForm.start_date
    ) {
      setRestoreError('Expected Completion Date must not be earlier than Start Date.');
      return;
    }
    setRestoreError(null);
    setRestoring(true);
    try {
      await peopleApi.restorePerson(id, {
        team_id: restoreForm.team_id,
        group_id: restoreForm.group_id || null,
        category: restoreForm.category,
        start_date: restoreForm.start_date || null,
        expected_end_date: restoreForm.expected_end_date || null,
      });
      setRestoreSuccess('Person restored to active.');
      setShowRestore(false);
      refetch();
    } catch (e) {
      setRestoreError(e instanceof Error ? e.message : 'Failed to restore.');
    } finally {
      setRestoring(false);
    }
  };

  const handleNewEngagement = async () => {
    // Reuse same modal but semantics differ; call new-engagement endpoint
    if (!id) return;
    if (!restoreForm.team_id) {
      setRestoreError('Team is required.');
      return;
    }
    setRestoreError(null);
    setRestoring(true);
    try {
      await peopleApi.startNewEngagement(id, {
        team_id: restoreForm.team_id,
        group_id: restoreForm.group_id || null,
        category: restoreForm.category,
        start_date: restoreForm.start_date || null,
        expected_end_date: restoreForm.expected_end_date || null,
      });
      setRestoreSuccess('New engagement started.');
      setShowRestore(false);
      refetch();
    } catch (e) {
      setRestoreError(e instanceof Error ? e.message : 'Failed to start new engagement.');
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Edit Member: {person.first_name} {person.last_name}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Update personal details, team/group assignments, status, or biography.
        </p>
      </div>

      {isAlumni && (
        <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
          <h2 className="text-sm font-bold text-amber-400 uppercase tracking-wider">Lifecycle Status — ALUMNI</h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-slate-500">Former Team</p>
              <p className="text-slate-900 font-medium">{person.former_team_name || '—'}</p>
            </div>
            <div>
              <p className="text-slate-500">Former Group</p>
              <p className="text-slate-900 font-medium">{person.former_group_name || '—'}</p>
            </div>
            <div>
              <p className="text-slate-500">Completed</p>
              <p className="text-slate-900 font-medium">{person.completion_date || '—'}</p>
            </div>
            <div>
              <p className="text-slate-500">Alumni Since</p>
              <p className="text-slate-900 font-medium">{person.alumni_since || '—'}</p>
            </div>
          </div>
          {restoreSuccess && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-xl">
              {restoreSuccess}
            </div>
          )}
          <div className="flex gap-2 pt-2">
            <Button variant="primary" size="sm" onClick={() => { setRestoreError(null); setShowRestore(true); }}>
              Restore to Active
            </Button>
            <Button variant="secondary" size="sm" onClick={() => { setRestoreError(null); setShowRestore(true); }}>
              Start New Engagement
            </Button>
          </div>
        </div>
      )}

      <PersonForm
        initialData={{
          first_name: person.first_name,
          last_name: person.last_name,
          team_id: person.team_id,
          group_id: person.group_id,
          role: person.role,
          bio: person.bio,
          photo_url: person.photo_url,
          linkedin_url: person.linkedin_url,
          category: person.category,
          is_lead: person.is_lead,
          is_active: person.is_active,
          display_order: person.display_order,
          start_date: (person as unknown as { start_date?: string | null }).start_date ?? null,
          expected_end_date: (person as unknown as { expected_end_date?: string | null }).expected_end_date ?? null,
        }}
        onSubmit={handleSubmit}
        isEditing={true}
      />

      <Modal isOpen={showRestore} onClose={() => setShowRestore(false)} title={isAlumni ? 'Restore to Active' : 'Start New Engagement'} maxWidth="lg">
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            {isAlumni
              ? 'This will remove the person from the Alumni directory and restore them to an active team. Previous Alumni history is preserved.'
              : 'Start a new active engagement for this person.'}
          </p>
          {restoreError && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl">{restoreError}</div>
          )}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Team *</label>
            <select
              value={restoreForm.team_id}
              onChange={(e) => setRestoreForm({ ...restoreForm, team_id: e.target.value, group_id: '' })}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
            >
              <option value="">-- Select Team --</option>
              {restoreTeams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Group</label>
            <select
              value={restoreForm.group_id}
              onChange={(e) => setRestoreForm({ ...restoreForm, group_id: e.target.value })}
              disabled={!restoreForm.team_id || restoreGroups.length === 0}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c] disabled:opacity-50"
            >
              <option value="">-- No Sub-Group (General) --</option>
              {restoreGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Category *</label>
            <select
              value={restoreForm.category}
              onChange={(e) => setRestoreForm({ ...restoreForm, category: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
            >
              <option value="associates">BM Associates (Active)</option>
              <option value="partners">BM Partners</option>
              <option value="founders">BM Founders</option>
              <option value="employees">BM Employees</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Start Date</label>
              <input
                type="date"
                value={restoreForm.start_date}
                onChange={(e) => setRestoreForm({ ...restoreForm, start_date: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c] [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Expected Completion Date</label>
              <input
                type="date"
                value={restoreForm.expected_end_date}
                onChange={(e) => setRestoreForm({ ...restoreForm, expected_end_date: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c] [color-scheme:dark]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setShowRestore(false)}
              className="px-4 py-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
            >
              Cancel
            </button>
            <Button variant="primary" size="sm" disabled={restoring} onClick={isAlumni ? handleRestore : handleNewEngagement}>
              {restoring ? 'Saving...' : isAlumni ? 'Restore to Active' : 'Start New Engagement'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

