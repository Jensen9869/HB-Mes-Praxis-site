import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';
import { ScrollToTop } from './components/navigation/ScrollToTop';
import { RouteTitle } from './components/navigation/RouteTitle';

// Layouts
import { PublicLayout } from './layouts/PublicLayout';
import { TeamHubLayout } from './layouts/TeamHubLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Public Pages
import { HomePage } from './pages/HomePage';
import { TeamHubPage } from './pages/TeamHubPage';
import { TeamsPage } from './pages/TeamsPage';
import { TeamPage } from './pages/TeamPage';
import { GroupPage } from './pages/GroupPage';
import { PersonPage } from './pages/PersonPage';
import { AssociatesPage } from './pages/AssociatesPage';
import { AlumniPage } from './pages/AlumniPage';
import { PartnersPage } from './pages/PartnersPage';
import { FoundersPage } from './pages/FoundersPage';
import { SearchPage } from './pages/SearchPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { SecurityPage } from './pages/SecurityPage';
import { TermsPage } from './pages/TermsPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Admin Pages
import { LoginPage } from './admin/pages/LoginPage';
import { ForgotPasswordPage } from './admin/pages/ForgotPasswordPage';
import { ResetPasswordPage } from './admin/pages/ResetPasswordPage';
import { ConfirmEmailPage } from './admin/pages/ConfirmEmailPage';
import { AdminDashboardPage } from './admin/pages/AdminDashboardPage';
import { PeopleManagementPage } from './admin/pages/PeopleManagementPage';
import { PersonCreatePage } from './admin/pages/PersonCreatePage';
import { PersonEditPage } from './admin/pages/PersonEditPage';
import { TeamsManagementPage } from './admin/pages/TeamsManagementPage';
import { GroupsManagementPage } from './admin/pages/GroupsManagementPage';
import { AdminUsersPage } from './admin/pages/AdminUsersPage';
import { AuditLogsPage } from './admin/pages/AuditLogsPage';
import { ChangePasswordPage } from './admin/pages/ChangePasswordPage';
import { AdminGuidePage } from './admin/pages/AdminGuidePage';
import { UniversityRegionsPage } from './admin/pages/UniversityRegionsPage';
import { UniversityCountriesPage } from './admin/pages/UniversityCountriesPage';
import { UniversityPartnersPage } from './admin/pages/UniversityPartnersPage';
import { UniversityPartnersPublicPage } from './pages/UniversityPartnersPublicPage';
import { UniversityPartnerRegionPage } from './pages/UniversityPartnerRegionPage';
import { UniversityPartnerCountryPage } from './pages/UniversityPartnerCountryPage';

export function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Public Home Route */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/search" element={<Navigate to="/teamhub/search" replace />} />
              <Route path="/privacy-policy" element={<PrivacyPage />} />
              <Route path="/security" element={<SecurityPage />} />
              <Route path="/terms" element={<TermsPage />} />
            </Route>

            {/* TeamHub Routes (with TeamHub Sub-header navigation) */}
            <Route path="/teamhub" element={<TeamHubLayout />}>
              <Route index element={<TeamHubPage />} />
              <Route path="teams" element={<TeamsPage />} />
              <Route path="teams/:slug" element={<TeamPage />} />
              <Route path="teams/:slug/groups/:groupSlug" element={<GroupPage />} />
              <Route path="people/:slug" element={<PersonPage />} />
              <Route path="associates" element={<AssociatesPage />} />
              <Route path="alumni" element={<AlumniPage />} />
              <Route path="partners" element={<PartnersPage />} />
              <Route path="partners/university" element={<UniversityPartnersPublicPage />} />
              <Route path="partners/university/:regionSlug" element={<UniversityPartnerRegionPage />} />
              <Route path="partners/university/:regionSlug/:countrySlug" element={<UniversityPartnerCountryPage />} />
              <Route path="founders" element={<FoundersPage />} />
              <Route path="search" element={<SearchPage />} />
            </Route>

            {/* Admin Authentication */}
            <Route path="/admin/login" element={<LoginPage />} />
            <Route path="/admin/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/admin/reset-password" element={<ResetPasswordPage />} />
            <Route path="/admin/confirm-email" element={<ConfirmEmailPage />} />

            {/* Admin Management System Routes (Protected) */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="people" element={<PeopleManagementPage />} />
              <Route path="people/new" element={<PersonCreatePage />} />
              <Route path="people/:id/edit" element={<PersonEditPage />} />
              <Route path="teams" element={<TeamsManagementPage />} />
              <Route path="groups" element={<GroupsManagementPage />} />
              <Route path="admins" element={<AdminUsersPage />} />
              <Route path="audit-logs" element={<AuditLogsPage />} />
              <Route path="change-password" element={<ChangePasswordPage />} />
              <Route path="guide" element={<AdminGuidePage />} />
              <Route path="university-regions" element={<UniversityRegionsPage />} />
              <Route path="university-countries" element={<UniversityCountriesPage />} />
              <Route path="university-partners" element={<UniversityPartnersPage />} />
            </Route>

            {/* 404 Route */}
            <Route element={<PublicLayout />}>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
          {/* Must come after <Routes>: runs last on route change so the
              path→title map is authoritative over per-page titles. */}
          <RouteTitle />
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
