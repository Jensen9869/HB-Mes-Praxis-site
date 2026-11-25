import React, { useState, useEffect } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { groupsApi } from '../../api/groups.api';
import { teamsApi } from '../../api/teams.api';
import { Group } from '../../types/group';
import { Team } from '../../types/team';
import { GroupForm } from '../components/GroupForm';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { DeleteConfirmationModal } from '../../components/ui/DeleteConfirmationModal';
import { FolderTree, PlusCircle, Edit2, Trash2, Users, AlertCircle, CheckCircle2 } from 'lucide-react';

export const GroupsManagementPage: React.FC = () => {
  usePageTitle('Groups');
  const [groups, setGroups] = useState<Group[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeamFilter, setSelectedTeamFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [groupsData, teamsData] = await Promise.all([
        groupsApi.getGroups({ team_id: selectedTeamFilter || undefined }),
        teamsApi.getTeams(),
      ]);
      setGroups(groupsData);
      setTeams(teamsData);
    } catch (err) {
      console.error('Failed to load groups', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedTeamFilter]);

  const handleOpenCreate = () => {
    setEditingGroup(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (group: Group) => {
    setEditingGroup(group);
    setModalOpen(true);
  };

  const handleSubmit = async (data: Partial<Group>) => {
    try {
      if (editingGroup) {
        await groupsApi.updateGroup(editingGroup.id, data);
        setNotification({ message: `Updated group "${data.name || editingGroup.name}".`, type: 'success' });
      } else {
        await groupsApi.createGroup(data);
        setNotification({ message: `Created new group "${data.name}".`, type: 'success' });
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

  const handleDeleteRequest = (id: string, name: string) => {
    setGroupToDelete({ id, name });
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!groupToDelete) return;
    setIsDeleting(true);
    try {
      await groupsApi.deleteGroup(groupToDelete.id);
      setNotification({
        message: `Successfully deleted group "${groupToDelete.name}".`,
        type: 'success',
      });
      setTimeout(() => setNotification(null), 4000);
      loadData();
    } catch (err) {
      setNotification({
        message: err instanceof Error ? err.message : 'Failed to delete group.',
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
            Groups Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure dynamic sub-groups within teams (e.g. Group A, Group B, SecOps).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedTeamFilter}
            onChange={(e) => setSelectedTeamFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          >
            <option value="">All Parent Teams</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenCreate}
            icon={<PlusCircle className="w-4 h-4" />}
          >
            Add Group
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

      {/* Groups Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groups.map((group) => (
          <div
            key={group.id}
            className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between space-y-4 shadow-xs"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center">
                  <FolderTree className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(group)}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
                    title="Edit Group"
                    aria-label={`Edit ${group.name}`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteRequest(group.id, group.name)}
                    className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                    title="Delete Group"
                    aria-label={`Delete ${group.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-[#ea580c] tracking-wider">
                  {group.team?.name || 'Assigned Team'}
                </span>
                <h3 className="text-base font-bold text-slate-900">{group.name}</h3>
                {group.description && (
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                    {group.description}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                <span>{group.member_count ?? 0} Members</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingGroup ? `Edit ${editingGroup.name}` : 'Create New Sub-Group'}
      >
        <GroupForm
          initialData={editingGroup || undefined}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setGroupToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Sub-Group"
        itemName={groupToDelete?.name || 'Group'}
        itemType="Group"
        isDeleting={isDeleting}
      />
    </div>
  );
};

