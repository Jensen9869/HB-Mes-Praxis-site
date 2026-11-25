import React from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import {
  BookOpen,
  LayoutDashboard,
  Users,
  PlusCircle,
  Layers,
  FolderTree,
  UserCog,
  ScrollText,
  KeyRound,
  LogOut,
  ArrowLeft,
  Shield,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Lightbulb,
  Info,
  LogIn,
  Search,
  RefreshCw,
  Edit2,
  Trash2,
  CheckCircle2,
} from 'lucide-react';

type CalloutType = 'tip' | 'warning' | 'info';

const Callout: React.FC<{ type: CalloutType; title: string; children: React.ReactNode }> = ({
  type,
  title,
  children,
}) => {
  const styles: Record<CalloutType, { box: string; icon: React.ReactNode; color: string }> = {
    tip: {
      box: 'bg-emerald-500/10 border-emerald-500/30',
      icon: <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />,
      color: 'text-emerald-400',
    },
    warning: {
      box: 'bg-amber-500/10 border-amber-500/30',
      icon: <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />,
      color: 'text-amber-400',
    },
    info: {
      box: 'bg-blue-500/10 border-blue-500/30',
      icon: <Info className="w-4 h-4 shrink-0 mt-0.5" />,
      color: 'text-blue-400',
    },
  };
  const s = styles[type];
  return (
    <div className={`p-4 rounded-xl border ${s.box} flex items-start gap-3`}>
      <span className={s.color}>{s.icon}</span>
      <div className="text-xs space-y-1">
        <p className={`font-semibold ${s.color}`}>{title}</p>
        <div className="text-slate-600 leading-relaxed">{children}</div>
      </div>
    </div>
  );
};

const Step: React.FC<{ n: number; title: string; children: React.ReactNode }> = ({ n, title, children }) => (
  <div className="flex gap-3.5">
    <div className="w-7 h-7 rounded-full bg-[#ea580c] text-slate-900 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
      {n}
    </div>
    <div className="space-y-1 pt-0.5">
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      <div className="text-xs text-slate-500 leading-relaxed space-y-1">{children}</div>
    </div>
  </div>
);

interface BtnRow {
  element: React.ReactNode;
  happens: React.ReactNode;
}

const BtnTable: React.FC<{ rows: BtnRow[] }> = ({ rows }) => (
  <div className="rounded-xl border border-slate-200 overflow-hidden">
    <table className="w-full text-xs">
      <thead>
        <tr className="text-left text-[10px] uppercase tracking-wider text-slate-500 bg-white border-b border-slate-200">
          <th className="px-4 py-2.5 font-semibold w-56">Button / Element</th>
          <th className="px-4 py-2.5 font-semibold">What happens</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-200">
        {rows.map((row, i) => (
          <tr key={i} className="align-top hover:bg-white/60">
            <td className="px-4 py-3 font-medium text-slate-900">{row.element}</td>
            <td className="px-4 py-3 text-slate-500 leading-relaxed">{row.happens}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const SectionTitle: React.FC<{ icon: React.ReactNode; title: string; subtitle: string; accent: string }> = ({
  icon,
  title,
  subtitle,
  accent,
}) => (
  <div className="flex items-center gap-4 pb-4 border-b border-slate-200">
    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${accent}`}>{icon}</div>
    <div>
      <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">{title}</h2>
      <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
    </div>
  </div>
);

const toc = [
  { id: 'overview', label: 'Welcome & Admin Roles' },
  { id: 'sign-in', label: 'Signing In & Account Access' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'members', label: 'Members' },
  { id: 'add-person', label: 'Add New Person' },
  { id: 'teams', label: 'Teams Management' },
  { id: 'groups', label: 'Groups Management' },
  { id: 'admin-users', label: 'Administrator Accounts' },
  { id: 'audit-log', label: 'Audit Log' },
  { id: 'security', label: 'Account Security (2FA)' },
  { id: 'topbar', label: 'Top Bar' },
  { id: 'tips', label: 'Key Things to Watch For' },
];

export const AdminGuidePage: React.FC = () => {
  usePageTitle('Admin Guide');
  return (
    <div className="space-y-8 max-w-4xl">
      {/* Hero */}
      <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ea580c] mb-3">
          <BookOpen className="w-3.5 h-3.5" />
          <span>BM TeamHub — Admin Guide</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Welcome to the Admin Portal
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed mt-2">
          This guide walks you through every page and button in the admin console. It explains exactly what
          happens when you click something, what to expect, and what to watch out for. Read it once and you
          will be comfortable managing the entire team directory.
        </p>
      </div>

      {/* Table of contents */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-3">
          Jump to a section
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
          {toc.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="text-xs text-slate-500 hover:text-[#ea580c] px-2.5 py-1.5 rounded-lg hover:bg-white transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>

      {/* ============ OVERVIEW ============ */}
      <section id="overview" className="space-y-4 scroll-mt-24">
        <SectionTitle
          icon={<BookOpen className="w-5 h-5 text-[#ea580c]" />}
          title="What is the Admin Portal?"
          subtitle="The control room for everyone and everything in BM TeamHub."
          accent="bg-orange-500/10"
        />
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3 text-xs text-slate-500 leading-relaxed">
          <p>
            The admin portal is where you manage the <span className="text-slate-900 font-medium">people</span>{' '}
            who appear on the public TeamHub site, the <span className="text-slate-900 font-medium">teams</span>{' '}
            and <span className="text-slate-900 font-medium">sub-groups</span> they belong to, and the{' '}
            <span className="text-slate-900 font-medium">administrator accounts</span> that are allowed to do the same.
            Changes you make here appear immediately on the public site.
          </p>
          <p>
            The sidebar is split into two groups. <span className="text-slate-900 font-medium">Management</span> is the
            day-to-day content work. <span className="text-slate-900 font-medium">System</span> covers security and
            oversight — some System pages are only visible to administrators.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-3">Who can do what</p>
          <BtnTable
            rows={[
              {
                element: (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded border bg-orange-500/10 text-orange-400 border-orange-500/30">
                    <Shield className="w-3 h-3" /> Admin
                  </span>
                ),
                happens: (
                  <>
                    Full access — members, teams, groups, <strong>Administrator Accounts</strong>, and the{' '}
                    <strong>Audit Log</strong>. Administrators are the only role that can invite and manage other
                    administrators.
                  </>
                ),
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded border bg-blue-500/10 text-blue-400 border-blue-500/30">
                    <Users className="w-3 h-3" /> Editor
                  </span>
                ),
                happens: (
                  <>
                    Manages content — creating and editing people, teams, groups, and media. Editors cannot open{' '}
                    <strong>Administrator Accounts</strong> or the <strong>Audit Log</strong>.
                  </>
                ),
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded border bg-slate-500/10 text-slate-500 border-slate-500/30">
                    <ScrollText className="w-3 h-3" /> Viewer
                  </span>
                ),
                happens: (
                  <>
                    Read-only — can browse the portal and see all data, but the backend refuses any create, edit, or
                    delete request. Viewers cannot change their own role.
                  </>
                ),
              },
            ]}
          />
        </div>

        <Callout type="info" title="How to change what you can do">
          Roles are assigned by an administrator on the <strong>Administrator Accounts</strong> page. You cannot change
          your own role.
        </Callout>
      </section>

      {/* ============ SIGN IN ============ */}
      <section id="sign-in" className="space-y-4 scroll-mt-24">
        <SectionTitle
          icon={<LogIn className="w-5 h-5 text-[#ea580c]" />}
          title="Signing In & Account Access"
          subtitle="How authentication works, including two-factor codes."
          accent="bg-orange-500/10"
        />
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
          <Step n={1} title="Enter your email and password">
            <p>On the login screen, enter the email and password issued to your administrator account and click{' '}
              <strong className="text-slate-900">Sign In to Admin Console</strong>.</p>
          </Step>
          <Step n={2} title="Enter your two-factor code (only if 2FA is enabled)">
            <p>If the account has two-factor authentication on, a blue banner appears asking for a{' '}
              <strong className="text-slate-900">6-digit security code</strong>. Open your authenticator app (for example
              Google Authenticator), read the current code, and click <strong className="text-slate-900">Verify &amp; Sign In</strong>.</p>
            <p>Codes refresh every 30 seconds. If yours has just changed, wait for the next one or hit{' '}
              <strong className="text-slate-900">Start over</strong> to re-enter.</p>
          </Step>
          <Step n={3} title="Change the default password (first time only)">
            <p>New administrators start with a temporary password and are <strong>locked out of everything else</strong>{' '}
              until they change it on the <strong className="text-slate-900">Account Security</strong> page. You cannot
              browse the portal until this is done.</p>
          </Step>
        </div>

        <Callout type="warning" title="Forgot your password?">
          Use <strong>Forgot password?</strong> on the login screen. Enter your email and a secure reset link is sent to
          your inbox. The link <strong>expires in 1 hour and can only be used once</strong>. Reset emails are delivered
          to your address — check the spam folder if it does not arrive.
        </Callout>

        <Callout type="warning" title="Locked out because of two-factor?">
          If you lose your authenticator app you will not be able to sign in with just a password. An{' '}
          <strong>administrator</strong> must open <strong>Administrator Accounts</strong>, use the{' '}
          <strong>reset password</strong> action, and the affected account's 2FA will be cleared so the person can sign
          in again with the new temporary password.
        </Callout>
      </section>

      {/* ============ DASHBOARD ============ */}
      <section id="dashboard" className="space-y-4 scroll-mt-24">
        <SectionTitle
          icon={<LayoutDashboard className="w-5 h-5 text-[#ea580c]" />}
          title="Dashboard"
          subtitle="A live snapshot of the whole directory with shortcuts to the main tasks."
          accent="bg-orange-500/10"
        />
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
          <p className="text-xs text-slate-500 leading-relaxed">
            The dashboard shows four counters — <strong className="text-slate-900">Total Members</strong> (with an active
            count), <strong className="text-slate-900">Teams</strong>, <strong className="text-slate-900">Sub-Groups</strong>,
            and <strong className="text-slate-900">Associates</strong>. Below them are three shortcuts to{' '}
            <strong className="text-slate-900">Members</strong>, <strong className="text-slate-900">Teams &amp; Leads</strong>,
            and <strong className="text-slate-900">Sub-Groups</strong>.
          </p>
          <BtnTable
            rows={[
              {
                element: (
                  <span className="inline-flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 text-slate-600" /> Refresh button
                  </span>
                ),
                happens: 'Re-fetches the latest numbers from the server. Useful after adding or removing records elsewhere.',
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5 text-[#ea580c]">
                    <PlusCircle className="w-3.5 h-3.5" /> Add New Person
                  </span>
                ),
                happens: 'Takes you straight to the Add New Person form.',
              },
              {
                element: 'Manage People Records / Configure Teams / Configure Groups',
                happens: 'Shortcuts to the Members, Teams Management, and Groups Management pages.',
              },
            ]}
          />
        </div>
      </section>

      {/* ============ MEMBERS ============ */}
      <section id="members" className="space-y-4 scroll-mt-24">
        <SectionTitle
          icon={<Users className="w-5 h-5 text-[#ea580c]" />}
          title="Members"
          subtitle="Search, filter, edit, and remove the people shown on the public site."
          accent="bg-orange-500/10"
        />
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
          <p className="text-xs text-slate-500 leading-relaxed">
            Every member of the organization lives here. Each row shows the person's photo, name and slug, role,
            team and sub-group, category, and whether they are active. Ten members are shown per page.
          </p>
          <BtnTable
            rows={[
              {
                element: (
                  <span className="inline-flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5 text-slate-600" /> Search box
                  </span>
                ),
                happens: (
                  <>
                    Filters the list <strong>as you type</strong>. It is case-insensitive, so{' '}
                    <span className="font-mono">Lineo</span>, <span className="font-mono">lineo</span>, and{' '}
                    <span className="font-mono">LINEo</span> all match the same people. It also matches{' '}
                    <strong>roles, team names, and group names</strong> — try typing{' '}
                    <span className="font-mono">architect</span> or <span className="font-mono">web development</span>.
                  </>
                ),
              },
              {
                element: 'Team & Category dropdowns',
                happens: 'Narrow the list to one team or one category (Associates, Alumni, Partners, Founders).',
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5">
                    <PlusCircle className="w-3.5 h-3.5 text-[#ea580c]" /> Add New Person
                  </span>
                ),
                happens: 'Opens the Add New Person form.',
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh
                  </span>
                ),
                happens: 'Reloads the current list from the server.',
              },
              {
                element: 'LinkedIn icon',
                happens: 'Opens that member\'s LinkedIn profile in a new tab (only shown when a URL is set).',
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    <Edit2 className="w-3.5 h-3.5" /> Edit (pencil)
                  </span>
                ),
                happens: 'Opens the Edit Member form, pre-filled with their details, so you can update anything.',
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5 text-red-400">
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </span>
                ),
                happens: (
                  <>
                    Shows a confirmation box. Once confirmed, the member is{' '}
                    <strong>permanently removed</strong> from the directory and from the public site.
                  </>
                ),
              },
            ]}
          />
        </div>

        <Callout type="warning" title="Deleting a member is permanent">
          There is no undo. The person's profile disappears from the public site immediately. If you only want to hide
          them temporarily, edit the profile and uncheck <strong>Active Member</strong> instead.
        </Callout>
      </section>

      {/* ============ ADD NEW PERSON ============ */}
      <section id="add-person" className="space-y-4 scroll-mt-24">
        <SectionTitle
          icon={<PlusCircle className="w-5 h-5 text-[#ea580c]" />}
          title="Add New Person"
          subtitle="The form that creates a new public profile."
          accent="bg-orange-500/10"
        />
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
          <p className="text-xs text-slate-500 leading-relaxed">
            Three fields are required — <strong className="text-slate-900">First Name</strong>,{' '}
            <strong className="text-slate-900">Last Name</strong>, and <strong className="text-slate-900">Role</strong> — plus
            a <strong className="text-slate-900">Team assignment</strong>. Everything else is optional and can be filled in
            later.
          </p>
          <BtnTable
            rows={[
              {
                element: 'First Name, Last Name, Role',
                happens: 'Required. The role is the job title shown on the public profile (e.g. "Full-Stack Developer").',
              },
              {
                element: 'Assigned Team',
                happens: 'Required. Pick the division the person belongs to. Changing it reloads the Sub-Group choices.',
              },
              {
                element: 'Sub-Group',
                happens: 'Optional. Assigns the person to a sub-group inside the chosen team (e.g. Group A).',
              },
              {
                element: 'Organizational Category',
                happens: 'Which public section they appear in: Associates, Alumni, Partners, Founders, or Employees (internal only).',
              },
              {
                element: 'Photo upload',
                happens: 'Uploads a profile photo or pastes an image URL. Without one, a placeholder avatar is used.',
              },
              {
                element: 'Brief Bio',
                happens: 'The description paragraph shown on the public profile.',
              },
              {
                element: 'LinkedIn Profile URL',
                happens: 'Adds a LinkedIn button to the public profile.',
              },
              {
                element: 'Project Lead Designation',
                happens: (
                  <>
                    Marks the person as a <strong>Project Lead</strong>. Leads are shown first and highlighted on team
                    pages.
                  </>
                ),
              },
              {
                element: 'Active Member',
                happens: (
                  <>
                    Uncheck to keep the profile in the system but <strong>hide it from the public site</strong>.
                  </>
                ),
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#ea580c]" /> Create Person
                  </span>
                ),
                happens: 'Saves the profile and returns you to the Members list, where the new person is visible.',
              },
            ]}
          />
        </div>
      </section>

      {/* ============ TEAMS ============ */}
      <section id="teams" className="space-y-4 scroll-mt-24">
        <SectionTitle
          icon={<Layers className="w-5 h-5 text-blue-400" />}
          title="Teams Management"
          subtitle="Create and configure the divisions of the organization."
          accent="bg-blue-500/10"
        />
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
          <p className="text-xs text-slate-500 leading-relaxed">
            Each card is a team — it shows the name, description, project lead, and how many members and sub-groups it
            has.
          </p>
          <BtnTable
            rows={[
              {
                element: (
                  <span className="inline-flex items-center gap-1.5">
                    <PlusCircle className="w-3.5 h-3.5 text-[#ea580c]" /> Add New Team
                  </span>
                ),
                happens: 'Opens a modal to create a team: name, description, banner photo, project lead, capabilities, and active status.',
              },
              {
                element: 'Edit (pencil)',
                happens: 'Opens the same modal pre-filled so you can update the team.',
              },
              {
                element: 'Delete',
                happens: 'Asks for confirmation, then permanently removes the team.',
              },
              {
                element: 'Project Lead dropdown',
                happens: 'Pick which active member leads the team. They are displayed as the lead on public team pages.',
              },
              {
                element: 'Capabilities (comma-separated)',
                happens: 'Short tags shown on the team page, e.g. "Cloud Services, API Design".',
              },
            ]}
          />
        </div>
        <Callout type="warning" title="Deleting a team removes it from the public site">
          Members assigned to that team are not deleted, but they lose their team grouping until reassigned. Prefer
          editing the team over deleting it when in doubt.
        </Callout>
      </section>

      {/* ============ GROUPS ============ */}
      <section id="groups" className="space-y-4 scroll-mt-24">
        <SectionTitle
          icon={<FolderTree className="w-5 h-5 text-purple-400" />}
          title="Groups Management"
          subtitle="Sub-groups that organize members inside a team."
          accent="bg-purple-500/10"
        />
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
          <p className="text-xs text-slate-500 leading-relaxed">
            Groups are the finer-grained buckets inside teams (for example Group A, Group B, or SecOps). Each card shows
            the parent team, the group name, its description, and how many members belong to it.
          </p>
          <BtnTable
            rows={[
              {
                element: 'Parent Team dropdown',
                happens: 'Filters the visible groups to a single team. Every group belongs to exactly one team.',
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5">
                    <PlusCircle className="w-3.5 h-3.5 text-[#ea580c]" /> Add Group
                  </span>
                ),
                happens: 'Opens a modal to create a group: name, parent team, description, and active status.',
              },
              {
                element: 'Edit (pencil)',
                happens: 'Opens the same modal pre-filled so you can update the group.',
              },
              {
                element: 'Delete',
                happens: 'Asks for confirmation, then permanently removes the group.',
              },
            ]}
          />
        </div>
      </section>

      {/* ============ ADMIN USERS ============ */}
      <section id="admin-users" className="space-y-4 scroll-mt-24">
        <SectionTitle
          icon={<UserCog className="w-5 h-5 text-[#ea580c]" />}
          title="Administrator Accounts"
          subtitle="Who can access the admin console, and their security state. Admins only."
          accent="bg-orange-500/10"
        />
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
          <p className="text-xs text-slate-500 leading-relaxed">
            This page lists every administrator, their role, whether they are active, whether they still must change
            their default password, whether they have two-factor enabled, and their last login time. Your own row is
            marked <strong className="text-slate-900">You</strong>.
          </p>
          <BtnTable
            rows={[
              {
                element: (
                  <span className="inline-flex items-center gap-1.5">
                    <PlusCircle className="w-3.5 h-3.5 text-[#ea580c]" /> Add Administrator
                  </span>
                ),
                happens: (
                  <>
                    Opens a modal for first name, last name, email, and role. On save, the system generates a{' '}
                    <strong>one-time initial password</strong>, shows it once in an amber notice, and emails it. The new
                    administrator must change it on first login.
                  </>
                ),
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </span>
                ),
                happens: (
                  <>
                    Lets you change the administrator's name, email, or role. You{' '}
                    <strong>cannot change your own role</strong>. Changing the email may put the new address into a{' '}
                    <strong>pending confirmation</strong> state until the person clicks the emailed link.
                  </>
                ),
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5 text-amber-400">
                    <KeyRound className="w-3.5 h-3.5" /> Reset password
                  </span>
                ),
                happens: (
                  <>
                    Forces a new <strong>one-time initial password</strong> (shown once and emailed). The person must
                    change it on next login. This is the fastest way to recover an account — and it also clears the
                    person's two-factor, so a lost authenticator can be recovered.
                  </>
                ),
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5 text-amber-400">
                    <ShieldAlert className="w-3.5 h-3.5" /> Deactivate / Reactivate
                  </span>
                ),
                happens: (
                  <>
                    Deactivating locks the account immediately — the person can no longer sign in. Reactivating restores
                    it. Deactivation is <strong>reversible</strong>.
                  </>
                ),
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5 text-red-400">
                    <Trash2 className="w-3.5 h-3.5" /> Deactivate (trash)
                  </span>
                ),
                happens: (
                  <>
                    Opens a warning dialog and then <strong>deactivates</strong> the account. It is a soft action — the
                    account can be reactivated at any time. You cannot deactivate your own account.
                  </>
                ),
              },
            ]}
          />
        </div>

        <Callout type="warning" title="One-time passwords are shown only once">
          When an administrator is created or their password is reset, the temporary password appears in an amber notice
          at the top of the page. It is not shown again — copy it immediately and share it securely. It is also emailed,
          but treat the on-screen copy as the reliable record.
        </Callout>
        <Callout type="tip" title="Keep at least one fully working admin">
          If you are the only administrator, never deactivate yourself (the UI already prevents it). Make sure at least
          one admin account stays active with a known password so the portal is never locked out.
        </Callout>
      </section>

      {/* ============ AUDIT LOG ============ */}
      <section id="audit-log" className="space-y-4 scroll-mt-24">
        <SectionTitle
          icon={<ScrollText className="w-5 h-5 text-[#ea580c]" />}
          title="Audit Log"
          subtitle="A read-only record of everything significant that has happened. Admins only."
          accent="bg-orange-500/10"
        />
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
          <p className="text-xs text-slate-500 leading-relaxed">
            The audit log is written automatically by the system. Every sign-in, failed sign-in, member/team/group
            change, password change, and two-factor action is recorded with a timestamp, the actor, the action, the
            target, whether it succeeded, and the IP address. It is <strong>view-only</strong> — there is no way to
            edit or delete entries.
          </p>
          <BtnTable
            rows={[
              {
                element: (
                  <span className="inline-flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5 text-slate-600" /> Search box
                  </span>
                ),
                happens: 'Filters as you type, case-insensitively, matching the action, actor, or target.',
              },
              {
                element: 'All Results / Succeeded / Failed',
                happens: 'Filters the log by outcome so you can, for example, spot only failed sign-ins.',
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 text-slate-600" /> Refresh
                  </span>
                ),
                happens: 'Reloads the latest entries.',
              },
            ]}
          />
        </div>
        <Callout type="tip" title="Use it to investigate">
          If someone reports they cannot sign in, or you want to see who changed a profile, the audit log is the first
          place to look — filter to <strong>Failed</strong> or search for the person's email.
        </Callout>
      </section>

      {/* ============ SECURITY ============ */}
      <section id="security" className="space-y-4 scroll-mt-24">
        <SectionTitle
          icon={<KeyRound className="w-5 h-5 text-[#ea580c]" />}
          title="Account Security"
          subtitle="Change your password, turn on two-factor authentication, and manage other sessions."
          accent="bg-orange-500/10"
        />
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Change password
          </p>
          <p className="text-xs text-slate-500 leading-relaxed">
            Enter your current password, then a new one (at least 8 characters) and confirm it. Click{' '}
            <strong className="text-slate-900">Update Password</strong>. Your other settings stay intact, and a
            confirmation email is sent to your address. After a successful change you are returned to the dashboard.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Two-factor authentication (2FA)
          </p>
          <div className="space-y-4">
            <Step n={1} title="Click 'Set Up Two-Factor Authentication'">
              <p>
                The backend generates a TOTP secret. The card expands to show a{' '}
                <strong className="text-slate-900">QR code</strong>, the manual setup key, an{' '}
                <span className="font-mono">otpauth://</span> link, a <strong className="text-slate-900">Copy Secret</strong>{' '}
                button, and a 6-digit <strong className="text-slate-900">Security Code</strong> input.
              </p>
            </Step>
            <Step n={2} title="Scan the QR code with an authenticator app">
              <p>
                Open Google Authenticator (or any TOTP app such as Authy or 1Password) and scan the code. The account is
                added using your email, and the app starts showing a 6-digit code that changes every 30 seconds.
              </p>
            </Step>
            <Step n={3} title="Enter the current code and click 'Enable'">
              <p>
                Type the 6-digit code that is showing right now and click{' '}
                <strong className="text-slate-900">Enable Two-Factor Authentication</strong>. The backend verifies it and
                switches 2FA on. <strong className="text-slate-900">This step is the real activation</strong> — until you
                complete it, 2FA is not yet required at login.
              </p>
            </Step>
            <Step n={4} title="From now on, every login needs a code">
              <p>
                Signing in now requires your password <strong>plus</strong> a current code from the app. To switch it off
                later, return here and use{' '}
                <strong className="text-slate-900">Disable Two-Factor Authentication</strong>, which asks for your current
                password and a live code before turning it off.
              </p>
            </Step>
          </div>
        </div>

        <Callout type="warning" title="Do not lose your authenticator">
          With 2FA enabled, your password alone will not get you in. If you lose the app, an administrator must reset
          your password on the <strong>Administrator Accounts</strong> page — that also clears 2FA — so you can sign in
          again.
        </Callout>
        <Callout type="tip" title="Cancelling setup is safe">
          If you cancel partway through the setup, two-factor stays <strong>off</strong> (the draft secret is simply
          discarded and replaced next time). No action is required to clean up.
        </Callout>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Active sessions</p>
          <p className="text-xs text-slate-500 leading-relaxed">
            The <strong className="text-slate-900">Log Out All Other Devices</strong> button signs out every other session on
            your account (other browsers, other computers). Your current device stays signed in. Use this if you think
            your account may have been used somewhere else.
          </p>
        </div>
      </section>

      {/* ============ TOP BAR ============ */}
      <section id="topbar" className="space-y-4 scroll-mt-24">
        <SectionTitle
          icon={<ArrowLeft className="w-5 h-5 text-slate-600" />}
          title="The Top Bar"
          subtitle="Two controls that are always available."
          accent="bg-slate-500/10"
        />
        <div className="p-5 rounded-2xl bg-white border border-slate-200">
          <BtnTable
            rows={[
              {
                element: (
                  <span className="inline-flex items-center gap-1.5 text-red-400">
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </span>
                ),
                happens: 'Ends your admin session and returns you to the sign-in screen. Your 2FA is still required next time.',
              },
              {
                element: (
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <ArrowLeft className="w-3.5 h-3.5" /> Public View
                  </span>
                ),
                happens: 'Leaves the portal and shows the public TeamHub site — exactly what visitors see.',
              },
            ]}
          />
        </div>
      </section>

      {/* ============ TIPS ============ */}
      <section id="tips" className="space-y-4 scroll-mt-24">
        <SectionTitle
          icon={<ShieldCheck className="w-5 h-5 text-[#ea580c]" />}
          title="Key Things to Watch For"
          subtitle="A quick recap of the most important cautions."
          accent="bg-orange-500/10"
        />
        <div className="space-y-3">
          <Callout type="warning" title="One-time passwords vanish after one look">
            When creating or resetting an administrator, the temporary password is shown once and then never again. Copy
            it immediately.
          </Callout>
          <Callout type="warning" title="New admins are locked out until they change the password">
            Anyone with a default password can only reach the Account Security page until they choose a new one.
          </Callout>
          <Callout type="warning" title="Deleting a member is permanent">
            There is no undo. To hide someone temporarily, edit them and uncheck <strong>Active Member</strong>.
          </Callout>
          <Callout type="warning" title="2FA is only active after you enable it">
            Scanning the QR code alone changes nothing — you must enter a valid code and click{' '}
            <strong>Enable Two-Factor Authentication</strong>.
          </Callout>
          <Callout type="tip" title="Search is live and forgiving">
            Every search box on the portal filters as you type and ignores capitalization — names, roles, teams, and
            groups all count. You never need to press Enter.
          </Callout>
          <Callout type="tip" title="The audit log is your memory">
            The system records the important actions automatically. You cannot edit it — that is by design.
          </Callout>
          <Callout type="info" title="Email changes need confirmation">
            Changing an administrator's email may show a <strong>pending change</strong> until the new address is
            confirmed by the person. The old address keeps working in the meantime.
          </Callout>
        </div>
      </section>

      {/* Footer */}
      <div className="flex items-center gap-2 text-xs text-slate-500 pb-4">
        <BookOpen className="w-3.5 h-3.5" />
        <span>
          Still stuck? Ask the most senior administrator, or check the Audit Log to see what changed recently.
        </span>
      </div>
    </div>
  );
};
