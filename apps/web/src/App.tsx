/**
 * Main App Component with React Router
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Providers
import { AuthProvider, useAuth } from '@/modules/auth/hooks/useAuth';
import { LanguageProvider } from '@/modules/auth/hooks/useLanguage';

// Components
import { LoginPage } from '@/modules/auth/components';
import { AppLayout } from '@/modules/auth/components/AppLayout';
import { ToastContainer } from '@/common/components/Toast';
import { LoadingOverlay } from '@/common/components/Loading';

// Pages
import {
  PatientsListPage,
  PatientDetailsPage,
  PatientFormPage,
} from '@/modules/patients';
import { AgendaPage, AppointmentFormPage } from '@/modules/appointments';
import { ConsultationPage, ConsultationsListPage } from '@/modules/consultations';
import { BillingPage, InvoiceDetailsPage } from '@/modules/billing';

// Types
import { UserRole } from '@/common/constants/enums';

// Create Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
});

// Protected Route Wrapper
const ProtectedRoute: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return <LoadingOverlay message="Chargement..." />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

// Get home path based on user role
const getHomePath = (role: UserRole): string => {
  switch (role) {
    case UserRole.SuperAdmin:
      return '/clients';
    case UserRole.Admin:
      return '/consultations';
    case UserRole.Secretary:
      return '/agenda';
    default:
      return '/agenda';
  }
};

// Role-Based Route Wrapper
const RoleRoute: React.FC<{
  allowedRoles: UserRole[];
  children: React.ReactNode;
}> = ({ allowedRoles, children }) => {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={getHomePath(user?.role || UserRole.Secretary)} replace />;
  }

  return <>{children}</>;
};

// Home Redirect based on role
const HomeRedirect: React.FC = () => {
  const { user } = useAuth();
  return <Navigate to={getHomePath(user?.role || UserRole.Secretary)} replace />;
};

// Placeholder for modules in development
const ComingSoon: React.FC<{ title: string; description?: string }> = ({
  title,
  description,
}) => (
  <div className="text-center py-20 text-slate-500">
    <h2 className="text-xl font-bold mb-2">{title}</h2>
    <p>{description || 'Module en développement'}</p>
  </div>
);

// App Routes
const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          {/* Medical Staff Routes */}
          <Route
            path="/patients"
            element={
              <RoleRoute allowedRoles={[UserRole.Admin, UserRole.Secretary]}>
                <PatientsListPage />
              </RoleRoute>
            }
          />
          <Route
            path="/patients/new"
            element={
              <RoleRoute allowedRoles={[UserRole.Admin, UserRole.Secretary]}>
                <PatientFormPage />
              </RoleRoute>
            }
          />
          <Route
            path="/patients/:patientId"
            element={
              <RoleRoute allowedRoles={[UserRole.Admin, UserRole.Secretary]}>
                <PatientDetailsPage />
              </RoleRoute>
            }
          />
          <Route
            path="/patients/:patientId/edit"
            element={
              <RoleRoute allowedRoles={[UserRole.Admin, UserRole.Secretary]}>
                <PatientFormPage />
              </RoleRoute>
            }
          />

          {/* Agenda & Appointments */}
          <Route
            path="/agenda"
            element={
              <RoleRoute allowedRoles={[UserRole.Admin, UserRole.Secretary]}>
                <AgendaPage />
              </RoleRoute>
            }
          />
          <Route
            path="/agenda/day/:date"
            element={
              <RoleRoute allowedRoles={[UserRole.Admin, UserRole.Secretary]}>
                <AgendaPage viewMode="day" />
              </RoleRoute>
            }
          />
          <Route
            path="/appointments/new"
            element={
              <RoleRoute allowedRoles={[UserRole.Admin, UserRole.Secretary]}>
                <AppointmentFormPage />
              </RoleRoute>
            }
          />
          <Route
            path="/appointments/new/:patientId"
            element={
              <RoleRoute allowedRoles={[UserRole.Admin, UserRole.Secretary]}>
                <AppointmentFormPage />
              </RoleRoute>
            }
          />

          {/* Consultations - Doctor Only */}
          <Route
            path="/consultations"
            element={
              <RoleRoute allowedRoles={[UserRole.Admin]}>
                <ConsultationsListPage />
              </RoleRoute>
            }
          />
          <Route
            path="/consultations/:appointmentId"
            element={
              <RoleRoute allowedRoles={[UserRole.Admin]}>
                <ConsultationPage />
              </RoleRoute>
            }
          />

          {/* Billing */}
          <Route
            path="/billing"
            element={
              <RoleRoute allowedRoles={[UserRole.Admin, UserRole.Secretary]}>
                <BillingPage />
              </RoleRoute>
            }
          />
          <Route
            path="/billing/:invoiceId"
            element={
              <RoleRoute allowedRoles={[UserRole.Admin, UserRole.Secretary]}>
                <InvoiceDetailsPage />
              </RoleRoute>
            }
          />

          {/* Settings */}
          <Route
            path="/settings"
            element={<ComingSoon title="Paramètres" description="Configuration du cabinet" />}
          />

          {/* Super Admin Routes */}
          <Route
            path="/clients"
            element={
              <RoleRoute allowedRoles={[UserRole.SuperAdmin]}>
                <ComingSoon title="Gestion Clients" />
              </RoleRoute>
            }
          />
          <Route
            path="/revenue"
            element={
              <RoleRoute allowedRoles={[UserRole.SuperAdmin]}>
                <ComingSoon title="Revenus" />
              </RoleRoute>
            }
          />

          {/* Default redirect based on role */}
          <Route path="/" element={<HomeRedirect />} />
          <Route path="*" element={<HomeRedirect />} />
        </Route>
      </Route>
    </Routes>
  );
};

// Root App with Providers
const App: React.FC = () => {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>
          <AuthProvider>
            <AppRoutes />
            <ToastContainer />
          </AuthProvider>
        </LanguageProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
};

export default App;
