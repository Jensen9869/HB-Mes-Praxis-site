import React, { useState } from 'react';
import { Outlet, NavLink, Link, Navigate, useLocation } from 'react-router-dom';
import { Logo } from '../components/branding/Logo';
import { PageContainer } from '../components/layout/PageContainer';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import {
  Users,
  Layers,
  FolderTree,
  ArrowLeft,
  LayoutDashboard,
  PlusCircle,
  LogOut,
  Shield,
  KeyRound,
  UserCog,
  ScrollText,
  BookOpen,
  Globe,
  MapPin,
  Handshake,
  Menu,
  X,
} from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const adminNav = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard className="w-4 h-4" />, adminOnly: false },
    { name: 'Members', path: '/admin/people', icon: <Users className="w-4 h-4" />, adminOnly: false },
    { name: 'Add New Person', path: '/admin/people/new', icon: <PlusCircle className="w-4 h-4" />, adminOnly: false },
    { name: 'Teams Management', path: '/admin/teams', icon: <Layers className="w-4 h-4" />, adminOnly: false },
    { name: 'Groups Management', path: '/admin/groups', icon: <FolderTree className="w-4 h-4" />, adminOnly: false },
    { name: 'University Regions', path: '/admin/university-regions', icon: <Globe className="w-4 h-4" />, adminOnly: false },
    { name: 'University Countries', path: '/admin/university-countries', icon: <MapPin className="w-4 h-4" />, adminOnly: false },
    { name: 'University Partners', path: '/admin/university-partners', icon: <Handshake className="w-4 h-4" />, adminOnly: false },
  ];

  const systemNav = [
    { name: 'Admin Guide', path: '/admin/guide', icon: <BookOpen className="w-4 h-4" />, adminOnly: false },
    { name: 'Admin Users', path: '/admin/admins', icon: <UserCog className="w-4 h-4" />, adminOnly: true },
    { name: 'Audit Log', path: '/admin/audit-logs', icon: <ScrollText className="w-4 h-4" />, adminOnly: true },
    { name: 'Account Security', path: '/admin/change-password', icon: <KeyRound className="w-4 h-4" />, adminOnly: false },
  ];

  const visibleNav = adminNav.filter((item) => !item.adminOnly || user?.role === 'admin');
  const visibleSystemNav = systemNav.filter((item) => !item.adminOnly || user?.role === 'admin');

  // Administrators whose password is still the generated default must change
  // it before using any other administrative functionality.
  const mustChangePassword = Boolean(user?.mustChangePassword);
  if (mustChangePassword && location.pathname !== '/admin/change-password') {
    return <Navigate to="/admin/change-password" replace />;
  }

  const renderNav = (item: { name: string; path: string; icon: React.ReactNode }) => (
    <NavLink
      key={item.path}
      to={item.path}
      end={item.path === '/admin'}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
          isActive
            ? 'bg-[#ea580c] text-white font-semibold shadow-xs'
            : 'text-neutral-400 hover:text-sky-300 hover:bg-sky-500/10'
        )
      }
    >
      <span className="shrink-0">{item.icon}</span>
      <span>{item.name}</span>
    </NavLink>
  );

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col antialiased">
        {/* Top Admin Bar */}
        <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30">
          <PageContainer>
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="md:hidden p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
                  aria-label="Open admin navigation menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <Logo variant="light" size="sm" isLink={false} />
                <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-neutral-800">
                  <span className="text-xs font-semibold uppercase tracking-wider text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
                    Admin Portal
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {user && (
                  <div className="hidden md:flex items-center gap-2 text-xs text-neutral-300 pr-2 border-r border-neutral-800">
                    <Shield className="w-3.5 h-3.5 text-[#ea580c]" />
                    <span className="font-medium">{user.email}</span>
                  </div>
                )}

                <button
                  onClick={() => logout()}
                  className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 px-2.5 py-1.5 rounded-lg hover:bg-neutral-800/80 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>

                <Link
                  to="/teamhub"
                  className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-sky-300 px-3 py-1.5 rounded-lg hover:bg-sky-500/10 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Public View</span>
                </Link>
              </div>
            </div>
          </PageContainer>
        </header>

        {/* Admin Body */}
        <div className="flex-1 flex flex-col md:flex-row">
          {/* Mobile Sidebar Overlay */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 z-40 md:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
              <aside
                className="absolute inset-y-0 left-0 w-72 bg-slate-900 border-r border-slate-800 p-4 overflow-y-auto transition-transform duration-200 ease-out"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <Logo variant="light" size="sm" isLink={false} />
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
                    aria-label="Close admin navigation menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="space-y-1" aria-label="Admin Navigation">
                  <p className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider px-3 py-2">
                    Management
                  </p>
                  {visibleNav.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/admin'}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-[#ea580c] text-white font-semibold shadow-xs'
                            : 'text-neutral-400 hover:text-sky-300 hover:bg-sky-500/10'
                        )
                      }
                    >
                      <span className="shrink-0">{item.icon}</span>
                      <span>{item.name}</span>
                    </NavLink>
                  ))}

                  <p className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider px-3 py-2 mt-4">
                    System
                  </p>
                  {visibleSystemNav.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-[#ea580c] text-white font-semibold shadow-xs'
                            : 'text-neutral-400 hover:text-sky-300 hover:bg-sky-500/10'
                        )
                      }
                    >
                      <span className="shrink-0">{item.icon}</span>
                      <span>{item.name}</span>
                    </NavLink>
                  ))}
                </nav>
              </aside>
            </div>
          )}

          {/* Desktop Sidebar */}
          <aside className="hidden md:block w-64 bg-slate-900 border-r border-slate-800 p-4 shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
            <nav className="space-y-1" aria-label="Admin Navigation">
              <p className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider px-3 py-2">
                Management
              </p>
              {visibleNav.map(renderNav)}

              <p className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider px-3 py-2 mt-4">
                System
              </p>
              {visibleSystemNav.map(renderNav)}
            </nav>
          </aside>

          {/* Content Area */}
          <main className="flex-1 p-6 sm:p-8 lg:p-10 bg-white">
            <Outlet />
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
};
