import React, { useState, useEffect } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { adminsApi } from '../../api/admins.api';
import { AdminAccount, AdminRole, ADMIN_ROLE_LABELS } from '../../types/admin';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import {
  UserCog,
  PlusCircle,
  Edit2,
  Trash2,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';

interface AdminFormState {
  first_name: string;
  last_name: string;
  email: string;
  role: AdminRole;
}

const EMPTY_FORM: AdminFormState = {
  first_name: '',
  last_name: '',
  email: '',
  role: 'admin',
};

const ROLE_DESCRIPTIONS: Record<AdminRole, string> = {
  admin: 'Full access including administrator account management.',
  editor: 'Manages teams, groups, people, and media.',
  viewer: 'Read-only access to the admin console.',
};

export const AdminUsersPage: React.FC = () => {
  usePageTitle('Admin Users');
  const { user: currentUser } = useAuth();
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminAccount | null>(null);
  const [form, setForm] = useState<AdminFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [adminToDelete, setAdminToDelete] = useState<AdminAccount | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [resettingId, setResettingId] = useState<number | null>(null);
  const [oneTimeNotice, setOneTimeNotice] = useState<{ title: string; body: string } | null>(null);

  const loadAdmins = async () => {
    setLoading(true);
    try {
      const data = await adminsApi.list();
      setAdmins(data);
    } catch (err) {
      console.error('Failed to load administrators', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const showOneTime = (title: string, body: string) => {
    setOneTimeNotice({ title, body });
    setTimeout(() => setOneTimeNotice(null), 60000);
  };

  const handleOpenCreate = () => {
    setEditingAdmin(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const handleOpenEdit = (admin: AdminAccount) => {
    setEditingAdmin(admin);
    setForm({
      first_name: admin.first_name,
      last_name: admin.last_name,
      email: admin.email,
      role: admin.role,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.first_name.trim() || !form.last_name.trim() || !form.email.trim()) {
      showNotification('First name, last name, and email are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingAdmin) {
        const changed: {
          first_name?: string;
          last_name?: string;
          email?: string;
          role?: AdminRole;
        } = {};
        if (form.first_name.trim() !== editingAdmin.first_name) changed.first_name = form.first_name.trim();
        if (form.last_name.trim() !== editingAdmin.last_name) changed.last_name = form.last_name.trim();
        if (form.email.trim().toLowerCase() !== editingAdmin.email.toLowerCase()) changed.email = form.email.trim();
        if (form.role !== editingAdmin.role) changed.role = form.role;
        const result = await adminsApi.update(editingAdmin.id, changed);
        showNotification(`Updated administrator "${form.first_name} ${form.last_name}".`, 'success');
        if (result.email_confirmation) {
          const hasToken = Boolean(result.email_confirmation.token);
          showOneTime(
            'Email change is pending confirmation',
            hasToken
              ? `The address for "${form.first_name} ${form.last_name}" will remain ${editingAdmin.email} until it is confirmed. Share the confirmation link with the administrator so they can verify the new address.`
              : `A confirmation link has been emailed to the new address. The address for "${form.first_name} ${form.last_name}" will remain ${editingAdmin.email} until the administrator confirms it.`
          );
        }
      } else {
        const result = await adminsApi.create({
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          email: form.email.trim(),
          role: form.role,
        });
        showNotification(`Created administrator "${form.first_name} ${form.last_name}".`, 'success');
        showOneTime(
          'One-time initial password',
          `Share this one-time initial password with "${form.first_name} ${form.last_name}" (${result.admin.email}). It will not be shown again and must be changed on first login:\n\n${result.initial_password}`
        );
      }
      setModalOpen(false);
      loadAdmins();
    } catch (err) {
      showNotification(err instanceof Error ? err.message : 'Operation failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (admin: AdminAccount) => {
    try {
      await adminsApi.update(admin.id, { is_active: !admin.is_active });
      showNotification(
        admin.is_active
          ? `Deactivated "${admin.first_name} ${admin.last_name}". They can no longer sign in.`
          : `Reactivated "${admin.first_name} ${admin.last_name}".`,
        'success'
      );
      loadAdmins();
    } catch (err) {
      showNotification(err instanceof Error ? err.message : 'Operation failed.', 'error');
    }
  };

  const handleDeleteRequest = (admin: AdminAccount) => {
    setAdminToDelete(admin);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!adminToDelete) return;
    setIsDeleting(true);
    try {
      await adminsApi.remove(adminToDelete.id);
      showNotification(`Deactivated "${adminToDelete.first_name} ${adminToDelete.last_name}".`, 'success');
      setDeleteModalOpen(false);
      setAdminToDelete(null);
      loadAdmins();
    } catch (err) {
      showNotification(err instanceof Error ? err.message : 'Failed to deactivate administrator.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResetPassword = async (admin: AdminAccount) => {
    setResettingId(admin.id);
    try {
      const result = await adminsApi.resetPassword(admin.id);
      showNotification(`Password reset for "${admin.first_name} ${admin.last_name}". They must change it on next login.`, 'success');
      showOneTime(
        'New one-time initial password',
        `Share this new one-time initial password with "${admin.first_name} ${admin.last_name}" (${admin.email}). It will not be shown again:\n\n${result.initial_password}`
      );
      loadAdmins();
    } catch (err) {
      showNotification(err instanceof Error ? err.message : 'Failed to reset password.', 'error');
    } finally {
      setResettingId(null);
    }
  };

  const isSelf = (admin: AdminAccount) =>
    currentUser ? String(admin.id) === currentUser.id : false;

  const roleBadge = (role: AdminRole) => {
    const styles: Record<AdminRole, string> = {
      admin: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
      editor: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      viewer: 'bg-slate-500/10 text-slate-500 border-slate-500/30',
    };
    return (
      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${styles[role]}`}>
        {ADMIN_ROLE_LABELS[role]}
      </span>
    );
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Administrator Accounts
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage who can access the admin console. New administrators sign in with the default password and must change it on first login.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleOpenCreate}
          icon={<PlusCircle className="w-4 h-4" />}
        >
          Add Administrator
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

      {oneTimeNotice && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
          <p className="text-xs font-semibold uppercase tracking-wider mb-1.5">
            {oneTimeNotice.title}
          </p>
          <p className="text-xs text-amber-100/90 leading-relaxed whitespace-pre-line font-mono">
            {oneTimeNotice.body}
          </p>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading administrators...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <th className="px-5 py-3 font-semibold">Administrator</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Last Login</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {admins.map((admin) => (
                  <tr key={admin.id} className="hover:bg-white/60 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center shrink-0">
                          <UserCog className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 flex items-center gap-2">
                            {admin.first_name} {admin.last_name}
                            {isSelf(admin) && (
                              <span className="text-[10px] font-medium text-slate-500 border border-slate-300 px-1.5 py-0.5 rounded">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-500">{admin.email}</p>
                          {admin.pending_email && (
                            <p className="text-[11px] text-amber-400 flex items-center gap-1 mt-0.5">
                              <AlertCircle className="w-3 h-3 shrink-0" />
                              Pending change: {admin.pending_email}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">{roleBadge(admin.role)}</td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-1.5">
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded border w-fit ${
                            admin.is_active
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : 'bg-red-500/10 text-red-400 border-red-500/30'
                          }`}
                        >
                          {admin.is_active ? 'Active' : 'Deactivated'}
                        </span>
                        {admin.must_change_password && (
                          <span className="text-[11px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded w-fit">
                            Must change password
                          </span>
                        )}
                        {admin.totp_enabled && (
                          <span className="text-[11px] font-semibold text-blue-400 bg-blue-500/10 border border-blue-500/30 px-2 py-0.5 rounded w-fit">
                            2FA enabled
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {admin.last_login_at
                        ? new Date(admin.last_login_at).toLocaleString()
                        : 'Never'}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(admin)}
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
                          title="Edit Administrator"
                          aria-label={`Edit ${admin.first_name} ${admin.last_name}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleResetPassword(admin)}
                          disabled={resettingId === admin.id}
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-amber-600 hover:bg-amber-50 transition-colors disabled:opacity-50"
                          title="Reset Password to Default"
                          aria-label={`Reset password for ${admin.first_name} ${admin.last_name}`}
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                        {!isSelf(admin) && (
                          <>
                            <button
                              onClick={() => handleToggleActive(admin)}
                              className={`p-1.5 rounded-lg transition-colors ${
                                admin.is_active
                                  ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400'
                                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400'
                              }`}
                              title={admin.is_active ? 'Deactivate' : 'Reactivate'}
                              aria-label={`${admin.is_active ? 'Deactivate' : 'Reactivate'} ${admin.first_name} ${admin.last_name}`}
                            >
                              <ShieldAlert className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteRequest(admin)}
                              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                              title="Deactivate (soft delete)"
                              aria-label={`Deactivate ${admin.first_name} ${admin.last_name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingAdmin ? `Edit ${editingAdmin.first_name} ${editingAdmin.last_name}` : 'Add Administrator'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                First Name
              </label>
              <input
                type="text"
                required
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                placeholder="First name"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Last Name
              </label>
              <input
                type="text"
                required
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                placeholder="Last name"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@birthdaymessaging.com"
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Role
            </label>
            {editingAdmin && isSelf(editingAdmin) ? (
              <p className="text-xs text-slate-500 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5">
                You cannot change your own role.
              </p>
            ) : (
              <div className="space-y-2">
                {(['admin', 'editor', 'viewer'] as AdminRole[]).map((role) => (
                  <label
                    key={role}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      form.role === role
                        ? 'bg-[#ea580c]/10 border-[#ea580c]/40'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={role}
                      checked={form.role === role}
                      onChange={() => setForm({ ...form, role })}
                      className="mt-0.5 accent-[#ea580c]"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-slate-900">
                        {ADMIN_ROLE_LABELS[role]}
                      </span>
                      <span className="block text-xs text-slate-500 mt-0.5">
                        {ROLE_DESCRIPTIONS[role]}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {!editingAdmin && (
            <p className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              New administrators receive a one-time initial password (shown once and emailed) and must change it on first login.
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" disabled={saving}>
              {saving ? 'Saving...' : editingAdmin ? 'Save Changes' : 'Create Administrator'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setAdminToDelete(null);
        }}
        title="Deactivate Administrator"
        maxWidth="sm"
      >
        <div className="space-y-5 text-slate-900">
          <div className="flex items-start gap-3.5 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-sm text-amber-300">Deactivation Warning</p>
              <p className="text-slate-600 leading-relaxed">
                Are you sure you want to deactivate
                <span className="font-bold text-slate-900">
                  {" "}&quot;{adminToDelete?.first_name} {adminToDelete?.last_name}&quot;
                </span>?
              </p>
              <p className="text-slate-500">
                The account will be disabled and the administrator will no longer be able to sign in. You can reactivate it at any time.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setDeleteModalOpen(false);
                setAdminToDelete(null);
              }}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              icon={<Trash2 className="w-4 h-4" />}
            >
              {isDeleting ? 'Deactivating...' : 'Confirm & Deactivate'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
