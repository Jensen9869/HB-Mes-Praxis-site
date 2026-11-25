import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle';
import { peopleApi } from '../../api/people.api';
import { teamsApi } from '../../api/teams.api';
import { Team } from '../../types/team';
import { PeopleTable } from '../components/PeopleTable';
import { Button } from '../../components/ui/Button';
import { Pagination } from '../../components/ui/Pagination';
import { DeleteConfirmationModal } from '../../components/ui/DeleteConfirmationModal';
import { Search, PlusCircle, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { usePeople } from '../../hooks/usePeople';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';

export const PeopleManagementPage: React.FC = () => {
  usePageTitle('People');
  const [search, setSearch] = useState('');
  const [selectedTeam, setSelectedTeam] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const [teams, setTeams] = useState<Team[]>([]);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const location = useLocation();

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [personToDelete, setPersonToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 350);

  const { data: people, loading, pagination, refetch } = usePeople({
    search: debouncedSearch.trim() || undefined,
    team_id: selectedTeam || undefined,
    category: selectedCategory || undefined,
    page: currentPage,
    limit: pageSize,
  });

  // Load teams for filter dropdown
  React.useEffect(() => {
    teamsApi.getTeams().then(setTeams).catch(console.error);
  }, []);

  // Surface success/error banner passed from the create/edit form pages
  React.useEffect(() => {
    const state = location.state as
      | { notification?: { message: string; type: 'success' | 'error' } }
      | null;
    if (state?.notification) {
      setNotification(state.notification);
      setTimeout(() => setNotification(null), 4000);
      window.history.replaceState({}, '');
    }
  }, [location.state]);

  const handleDeleteRequest = (id: string, name: string) => {
    setPersonToDelete({ id, name });
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!personToDelete) return;
    setIsDeleting(true);
    try {
      await peopleApi.deletePerson(personToDelete.id);
      setNotification({
        message: `Successfully deleted "${personToDelete.name}" from TeamHub.`,
        type: 'success',
      });
      setTimeout(() => setNotification(null), 4000);
      refetch();
    } catch (err) {
      setNotification({
        message: err instanceof Error ? err.message : 'Failed to delete record.',
        type: 'error',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            People Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage all members, assign to teams &amp; sub-groups, and update bios.
          </p>
        </div>

        <Link to="/admin/people/new">
          <Button variant="primary" size="sm" icon={<PlusCircle className="w-4 h-4" />}>
            Add New Person
          </Button>
        </Link>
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

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by name or role..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Team Filter */}
          <select
            value={selectedTeam}
            onChange={(e) => {
              setSelectedTeam(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          >
            <option value="">All Teams</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          >
            <option value="">All Categories</option>
            <option value="associates">Associates</option>
            <option value="alumni">Alumni</option>
            <option value="partners">Partners</option>
            <option value="founders">Founders</option>
            <option value="employees">Employees</option>
          </select>

          <button
            onClick={() => refetch()}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-900 transition-colors"
            title="Refresh list"
            aria-label="Refresh List"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Table & Pagination */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs p-4">
        <PeopleTable
          people={people}
          onDelete={handleDeleteRequest}
          loading={loading}
        />

        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.total}
          pageSize={pagination.pageSize}
          onPageChange={(p) => setCurrentPage(p)}
          className="border-t border-slate-200/80 pt-4 mt-2"
        />
      </div>

      {/* Accessible Delete Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setPersonToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Member"
        itemName={personToDelete?.name || 'Member'}
        itemType="Person"
        isDeleting={isDeleting}
      />
    </div>
  );
};

