import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { PlaceholderPage } from '../pages/PlaceholderPage';
import { AccessLevels, UserRoles } from '../types/enums';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicOnlyRoute } from './PublicOnlyRoute';

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rotas públicas apenas para visitantes não autenticados */}
        <Route element={<PublicOnlyRoute />}>
          <Route
            path="/login"
            element={<PlaceholderPage title="Login" description="Autenticação de usuário." />}
          />
          <Route
            path="/cadastro"
            element={<PlaceholderPage title="Cadastro" description="Registro de novo usuário." />}
          />
        </Route>
        <Route
          path="/confirmar-email"
          element={<PlaceholderPage title="Confirmar E-mail" description="Confirmação de conta." />}
        />
        <Route
          path="/reenviar-confirmacao"
          element={
            <PlaceholderPage
              title="Reenviar Confirmação"
              description="Solicitar novo link de confirmação."
            />
          }
        />
        <Route
          path="/esqueci-senha"
          element={
            <PlaceholderPage title="Esqueci Minha Senha" description="Solicitar redefinição." />
          }
        />
        <Route
          path="/resetar-senha"
          element={<PlaceholderPage title="Redefinir Senha" description="Nova senha via token." />}
        />
        <Route
          path="/confirmar-alteracao-email"
          element={
            <PlaceholderPage
              title="Confirmar Alteração de E-mail"
              description="Confirmação de novo e-mail."
            />
          }
        />
        <Route
          path="/confirmar-alteracao-senha"
          element={
            <PlaceholderPage
              title="Confirmar Alteração de Senha"
              description="Confirmação de nova senha."
            />
          }
        />

        {/* Rotas autenticadas */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route
              path="/"
              element={
                <PlaceholderPage title="Dashboard" description="Visão geral conforme perfil." />
              }
            />
            <Route
              path="/perfil"
              element={
                <PlaceholderPage title="Meu Perfil" description="Dados pessoais e endereço." />
              }
            />
            <Route
              path="/perfil/seguranca"
              element={
                <PlaceholderPage
                  title="Segurança da Conta"
                  description="Alteração de senha e e-mail."
                />
              }
            />
            <Route
              path="/servicos"
              element={
                <PlaceholderPage
                  title="Catálogo de Serviços"
                  description="Listagem de serviços de manutenção."
                />
              }
            />

            {/* Cliente */}
            <Route element={<ProtectedRoute allowedRoles={[UserRoles.Cliente]} />}>
              <Route
                path="/solicitacoes"
                element={
                  <PlaceholderPage
                    title="Minhas Solicitações"
                    description="Listagem de OS do cliente."
                  />
                }
              />
              <Route
                path="/solicitacoes/nova"
                element={
                  <PlaceholderPage
                    title="Nova Solicitação"
                    description="Abertura de Ordem de Serviço."
                  />
                }
              />
              <Route
                path="/solicitacoes/:id"
                element={
                  <PlaceholderPage
                    title="Detalhes da Solicitação"
                    description="Timeline, orçamento e PDFs da OS."
                  />
                }
              />
            </Route>

            {/* Técnico */}
            <Route element={<ProtectedRoute allowedRoles={[UserRoles.Tecnico]} />}>
              <Route
                path="/tecnico/fila"
                element={
                  <PlaceholderPage
                    title="Fila de Novas Solicitações"
                    description="OS aguardando aceite."
                  />
                }
              />
              <Route
                path="/tecnico/atendimentos"
                element={
                  <PlaceholderPage
                    title="Atendimentos"
                    description="Ordens de serviço em atendimento."
                  />
                }
              />
              <Route
                path="/tecnico/atendimentos/:id"
                element={
                  <PlaceholderPage
                    title="Gestão da Ordem de Serviço"
                    description="Diagnóstico, peças, pagamento e envio de e-mails."
                  />
                }
              />
              <Route
                path="/servicos/novo"
                element={
                  <PlaceholderPage
                    title="Novo Serviço"
                    description="Cadastro de serviço no catálogo."
                  />
                }
              />
            </Route>

            {/* Técnico ou Admin */}
            <Route
              element={
                <ProtectedRoute
                  allowAnyOf={{ roles: [UserRoles.Tecnico], accessLevels: [AccessLevels.Admin] }}
                />
              }
            >
              <Route
                path="/servicos/:id/editar"
                element={
                  <PlaceholderPage
                    title="Editar Serviço"
                    description="Edição de serviço de manutenção."
                  />
                }
              />
            </Route>

            {/* Admin */}
            <Route element={<ProtectedRoute requiredAccessLevel={AccessLevels.Admin} />}>
              <Route
                path="/admin/usuarios"
                element={
                  <PlaceholderPage
                    title="Usuários"
                    description="Gerenciamento administrativo de usuários."
                  />
                }
              />
              <Route
                path="/admin/usuarios/:id"
                element={
                  <PlaceholderPage
                    title="Detalhes do Usuário"
                    description="Consulta cadastral do usuário."
                  />
                }
              />
            </Route>
          </Route>
        </Route>

        <Route
          path="/acesso-negado"
          element={
            <PlaceholderPage
              title="Acesso Negado (403)"
              description="Você não possui permissão para acessar esta página."
            />
          }
        />
        <Route
          path="*"
          element={
            <PlaceholderPage
              title="Página Não Encontrada (404)"
              description="O endereço informado não existe."
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
