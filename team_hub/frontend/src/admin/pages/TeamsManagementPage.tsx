import React, { useState, useEffect } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { teamsApi } from '../../api/teams.api';
import { Team } from '../../types/team';
import { TeamForm } from '../components/TeamForm';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { DeleteConfirmationModal } from '../../components/ui/DeleteConfirmationModal';
import { Layers, PlusCircle, Edit2, Trash2, Users, FolderTree, AlertCircle, CheckCircle2 } from 'lucide-react';

export const TeamsManagementPage: React.FC = () => {
  usePageTitle('Teams');
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const loadTeams = async () => {
    setLoading(true);
    try {
      const data = await teamsApi.getTeams();
      setTeams(data);
    } catch (err) {
      console.error('Failed to load teams', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();
  }, []);

  const handleOpenCreate = () => {
    setEditingTeam(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (team: Team) => {
    setEditingTeam(team);
    setModalOpen(true);
  };

  const handleSubmit = async (data: Partial<Team>) => {
    try {
      if (editingTeam) {
        await teamsApi.updateTeam(editingTeam.id, data);
        setNotification({ message: `Updated team "${data.name || editingTeam.name}".`, type: 'success' });
      } else {
        await teamsApi.createTeam(data);
        setNotification({ message: `Created new team "${data.name}".`, type: 'success' });
      }
      setModalOpen(false);
      setTimeout(() => setNotification(null), 4000);
      loadTeams();
    } catch (err) {
      setNotification({
        message: err instanceof Error ? err.message : 'Operation failed.',
        type: 'error',
      });
    }
  };

  const handleDeleteRequest = (id: string, name: string) => {
    setTeamToDelete({ id, name });
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!teamToDelete) return;
    setIsDeleting(true);
    try {
      await teamsApi.deleteTeam(teamToDelete.id);
      setNotification({
        message: `Successfully deleted team "${teamToDelete.name}".`,
        type: 'success',
      });
      setTimeout(() => setNotification(null), 4000);
      loadTeams();
    } catch (err) {
      setNotification({
        message: err instanceof Error ? err.message : 'Failed to delete team.',
        type: 'error',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Teams Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure organizational divisions, project leads, descriptions, and capabilities.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleOpenCreate}
          icon={<PlusCircle className="w-4 h-4" />}
        >
          Add New Team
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

      {/* Teams Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teams.map((team) => (
          <div
            key={team.id}
            className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between space-y-4 shadow-xs"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
               <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center overflow-hidden">
  {team.photo_url ? (
    <img
      src={team.photo_url}
      alt={`${team.name} team`}
      className="w-full h-full object-cover"
    />
  ) : (
    <Layers className="w-5 h-5" />
  )}
</div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(team)}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
                    title="Edit Team"
                    aria-label={`Edit ${team.name}`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteRequest(team.id, team.name)}
                    className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                    title="Delete Team"
                    aria-label={`Delete ${team.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900">{team.name}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                  {team.description}
                </p>
              </div>

              {team.project_lead_name && (
                <p className="text-xs text-slate-600">
                  <span className="text-[#ea580c] font-semibold">Lead:</span> {team.project_lead_name}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                <span>{team.member_count ?? 0} Members</span>
              </span>
              <span className="flex items-center gap-1">
                <FolderTree className="w-3.5 h-3.5" />
                <span>{team.group_count ?? 0} Groups</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTeam ? `Edit ${editingTeam.name}` : 'Create New Team'}
      >
        <TeamForm
          initialData={editingTeam || undefined}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setTeamToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Organizational Team"
        itemName={teamToDelete?.name || 'Team'}
        itemType="Team"
        isDeleting={isDeleting}
      />
    </div>
  );
};

