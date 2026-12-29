import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { PublicLayout } from '../components/PublicLayout';
import { DashboardPage } from '../pages/DashboardPage';
import { ForbiddenPage } from '../pages/ForbiddenPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ContactPage } from '../pages/public/ContactPage';
import { PublicCatalogPage } from '../pages/public/PublicCatalogPage';
import { PublicHomePage } from '../pages/public/PublicHomePage';
import { AdminUserDetailPage } from '../pages/admin/AdminUserDetailPage';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage';
import { ConfirmEmailChangePage } from '../pages/auth/ConfirmEmailChangePage';
import { ConfirmEmailPage } from '../pages/auth/ConfirmEmailPage';
import { ConfirmPasswordChangePage } from '../pages/auth/ConfirmPasswordChangePage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ResendConfirmationPage } from '../pages/auth/ResendConfirmationPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
import { ProfilePage } from '../pages/profile/ProfilePage';
import { ProfileSecurityPage } from '../pages/profile/ProfileSecurityPage';
import { MaintenanceServiceFormPage } from '../pages/services/MaintenanceServiceFormPage';
import { MaintenanceServicesPage } from '../pages/services/MaintenanceServicesPage';
import { ClientServiceRequestDetailPage } from '../pages/serviceRequests/ClientServiceRequestDetailPage';
import { MyServiceRequestsPage } from '../pages/serviceRequests/MyServiceRequestsPage';
import { NewServiceRequestPage } from '../pages/serviceRequests/NewServiceRequestPage';
import { TechnicianQueuePage } from '../pages/serviceRequests/TechnicianQueuePage';
import { TechnicianServiceRequestManagePage } from '../pages/serviceRequests/TechnicianServiceRequestManagePage';
import { TechnicianServiceRequestsPage } from '../pages/serviceRequests/TechnicianServiceRequestsPage';
import { AccessLevels, UserRoles } from '../types/enums';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicOnlyRoute } from './PublicOnlyRoute';
import { RootEntryContent, RootEntryPage } from './RootEntryPage';

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Entrada principal: Home pública para visitantes ou Dashboard para autenticados */}
        <Route element={<RootEntryPage />}>
          <Route path="/" element={<RootEntryContent />} />
        </Route>

        {/* Rotas públicas institucionais */}
        <Route element={<PublicLayout />}>
          <Route path="/inicio" element={<PublicHomePage />} />
          <Route path="/catalogo" element={<PublicCatalogPage />} />
          <Route path="/contato" element={<ContactPage />} />
        </Route>

        {/* Rotas públicas apenas para visitantes não autenticados */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cadastro" element={<RegisterPage />} />
        </Route>
        <Route path="/confirmar-email" element={<ConfirmEmailPage />} />
        <Route path="/reenviar-confirmacao" element={<ResendConfirmationPage />} />
        <Route path="/esqueci-senha" element={<ForgotPasswordPage />} />
        <Route path="/resetar-senha" element={<ResetPasswordPage />} />
        <Route path="/confirmar-alteracao-email" element={<ConfirmEmailChangePage />} />
        <Route path="/confirmar-alteracao-senha" element={<ConfirmPasswordChangePage />} />

        {/* Rotas autenticadas */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/perfil" element={<ProfilePage />} />
            <Route path="/perfil/seguranca" element={<ProfileSecurityPage />} />
            <Route path="/servicos" element={<MaintenanceServicesPage />} />

            {/* Cliente */}
            <Route element={<ProtectedRoute allowedRoles={[UserRoles.Cliente]} />}>
              <Route path="/solicitacoes" element={<MyServiceRequestsPage />} />
              <Route path="/solicitacoes/nova" element={<NewServiceRequestPage />} />
              <Route path="/solicitacoes/:id" element={<ClientServiceRequestDetailPage />} />
            </Route>

            {/* Técnico */}
            <Route element={<ProtectedRoute allowedRoles={[UserRoles.Tecnico]} />}>
              <Route path="/tecnico/fila" element={<TechnicianQueuePage />} />
              <Route path="/tecnico/atendimentos" element={<TechnicianServiceRequestsPage />} />
              <Route
                path="/tecnico/atendimentos/:id"
                element={<TechnicianServiceRequestManagePage />}
              />
              <Route path="/servicos/novo" element={<MaintenanceServiceFormPage />} />
            </Route>

            {/* Técnico ou Admin */}
            <Route
              element={
                <ProtectedRoute
                  allowAnyOf={{ roles: [UserRoles.Tecnico], accessLevels: [AccessLevels.Admin] }}
                />
              }
            >
              <Route path="/servicos/:id/editar" element={<MaintenanceServiceFormPage />} />
            </Route>

            {/* Admin */}
            <Route element={<ProtectedRoute requiredAccessLevel={AccessLevels.Admin} />}>
              <Route path="/admin/usuarios" element={<AdminUsersPage />} />
              <Route path="/admin/usuarios/:id" element={<AdminUserDetailPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="/acesso-negado" element={<ForbiddenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
