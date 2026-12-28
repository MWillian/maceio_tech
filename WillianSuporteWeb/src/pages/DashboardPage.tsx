import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Inbox,
  Loader2,
  Plus,
  User as UserIcon,
  UserCheck,
  UserX,
  Users,
  Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiErrorAlert } from '../components/ApiErrorAlert';
import { ServiceRequestStatusBadge } from '../components/ServiceRequestStatusBadge';
import { useAuth } from '../contexts/AuthContext';
import { extractErrorMessages } from '../services/authService';
import { maintenanceService } from '../services/maintenanceService';
import {
  serviceRequestService,
  type ServiceRequestItemDto,
} from '../services/serviceRequestService';
import { userService } from '../services/userService';
import { AccessLevels, ServiceRequestStatus, UserRoles } from '../types/enums';
import { EQUIPMENT_LABELS, formatDateTime } from '../utils/serviceRequestLabels';

interface MetricCard {
  label: string;
  value: number | null;
  to: string;
  icon: typeof ClipboardList;
}

export function DashboardPage() {
  const { user } = useAuth();
  const isTechnician = user?.role === UserRoles.Tecnico;
  const isAdmin = user?.accessLevel === AccessLevels.Admin;
  const isClient = user?.role === UserRoles.Cliente;

  const [recentRequests, setRecentRequests] = useState<ServiceRequestItemDto[]>([]);
  const [queueCount, setQueueCount] = useState<number | null>(null);
  const [totalRequestsCount, setTotalRequestsCount] = useState<number | null>(null);
  const [inProgressCount, setInProgressCount] = useState<number | null>(null);
  const [finishedCount, setFinishedCount] = useState<number | null>(null);
  const [activeServicesCount, setActiveServicesCount] = useState<number | null>(null);
  const [activeUsersCount, setActiveUsersCount] = useState<number | null>(null);
  const [inactiveUsersCount, setInactiveUsersCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setIsLoading(true);
      setErrors([]);

      try {
        if (isTechnician) {
          const [queuePage, recentPage, inProgressPage, finishedPage, servicesPage] =
            await Promise.all([
              serviceRequestService.getUnassignedQueue({ page: 1, pageSize: 1 }),
              serviceRequestService.getServiceRequests({
                page: 1,
                pageSize: 5,
                sortBy: 'createdAt',
                sortDirection: 'desc',
              }),
              serviceRequestService.getServiceRequests({
                status: ServiceRequestStatus.InProgress,
                page: 1,
                pageSize: 1,
              }),
              serviceRequestService.getServiceRequests({
                status: ServiceRequestStatus.Finished,
                page: 1,
                pageSize: 1,
              }),
              maintenanceService.getAll({ isActive: true, page: 1, pageSize: 1 }),
            ]);

          if (!active) return;
          setQueueCount(queuePage.totalCount);
          setRecentRequests(recentPage.items);
          setInProgressCount(inProgressPage.totalCount);
          setFinishedCount(finishedPage.totalCount);
          setActiveServicesCount(servicesPage.totalCount);
        } else if (isClient) {
          const [recentPage, inProgressPage, finishedPage, servicesPage] = await Promise.all([
            serviceRequestService.getServiceRequests({
              page: 1,
              pageSize: 5,
              sortBy: 'createdAt',
              sortDirection: 'desc',
            }),
            serviceRequestService.getServiceRequests({
              status: ServiceRequestStatus.InProgress,
              page: 1,
              pageSize: 1,
            }),
            serviceRequestService.getServiceRequests({
              status: ServiceRequestStatus.Finished,
              page: 1,
              pageSize: 1,
            }),
            maintenanceService.getAll({ isActive: true, page: 1, pageSize: 1 }),
          ]);

          if (!active) return;
          setRecentRequests(recentPage.items);
          setTotalRequestsCount(recentPage.totalCount);
          setInProgressCount(inProgressPage.totalCount);
          setFinishedCount(finishedPage.totalCount);
          setActiveServicesCount(servicesPage.totalCount);
        }

        if (isAdmin) {
          const [activeUsersPage, inactiveUsersPage, servicesPage] = await Promise.all([
            userService.getUsers({ isActive: true, page: 1, pageSize: 1 }),
            userService.getUsers({ isActive: false, page: 1, pageSize: 1 }),
            maintenanceService.getAll({ isActive: true, page: 1, pageSize: 1 }),
          ]);
          if (!active) return;
          setActiveUsersCount(activeUsersPage.totalCount);
          setInactiveUsersCount(inactiveUsersPage.totalCount);
          setActiveServicesCount(servicesPage.totalCount);
        }
      } catch (error) {
        if (!active) return;
        setErrors(extractErrorMessages(error));
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadDashboard();
    return () => {
      active = false;
    };
  }, [isClient, isTechnician, isAdmin]);

  const metricCards: MetricCard[] = [];

  if (isClient) {
    metricCards.push(
      {
        label: 'Total de Solicitações',
        value: totalRequestsCount,
        to: '/solicitacoes',
        icon: ClipboardList,
      },
      {
        label: 'Em Andamento',
        value: inProgressCount,
        to: '/solicitacoes',
        icon: Clock,
      },
      {
        label: 'Finalizadas',
        value: finishedCount,
        to: '/solicitacoes',
        icon: CheckCircle2,
      },
      {
        label: 'Serviços Disponíveis',
        value: activeServicesCount,
        to: '/servicos',
        icon: Wrench,
      },
    );
  }

  if (isTechnician) {
    metricCards.push(
      {
        label: 'OS na Fila',
        value: queueCount,
        to: '/tecnico/fila',
        icon: Inbox,
      },
      {
        label: 'Em Andamento',
        value: inProgressCount,
        to: '/tecnico/atendimentos',
        icon: Clock,
      },
      {
        label: 'Finalizadas',
        value: finishedCount,
        to: '/tecnico/atendimentos',
        icon: CheckCircle2,
      },
      {
        label: 'Serviços Ativos',
        value: activeServicesCount,
        to: '/servicos',
        icon: Wrench,
      },
    );
  }

  if (isAdmin) {
    metricCards.push(
      {
        label: 'Usuários Ativos',
        value: activeUsersCount,
        to: '/admin/usuarios',
        icon: UserCheck,
      },
      {
        label: 'Usuários Inativos',
        value: inactiveUsersCount,
        to: '/admin/usuarios',
        icon: UserX,
      },
    );
    if (!isClient && !isTechnician) {
      metricCards.push({
        label: 'Serviços Ativos',
        value: activeServicesCount,
        to: '/servicos',
        icon: Wrench,
      });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Olá, {user?.name ?? 'Usuário'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Painel inicial com indicadores e atalhos conforme seu perfil de acesso.
        </p>
      </div>

      <ApiErrorAlert messages={errors} />

      {metricCards.length > 0 && (
        <section
          aria-label="Indicadores principais"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {metricCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                to={card.to}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 uppercase">{card.label}</span>
                  <span className="rounded-lg bg-slate-100 p-1.5 text-slate-600">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 text-2xl font-semibold text-slate-900">
                  {card.value !== null ? card.value : '—'}
                </p>
              </Link>
            );
          })}
        </section>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isClient && (
          <>
            <Link
              to="/solicitacoes/nova"
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <Plus className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:text-blue-600" />
              </div>
              <h2 className="mt-4 font-semibold text-slate-900">Nova Solicitação</h2>
              <p className="mt-1 text-sm text-slate-600">
                Abra uma nova ordem de serviço para manutenção do seu equipamento.
              </p>
            </Link>

            <Link
              to="/solicitacoes"
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-slate-100 p-2 text-slate-700">
                  <ClipboardList className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:text-blue-600" />
              </div>
              <h2 className="mt-4 font-semibold text-slate-900">Minhas Solicitações</h2>
              <p className="mt-1 text-sm text-slate-600">
                Acompanhe o status, aprove orçamentos e baixe documentos em PDF.
              </p>
            </Link>
          </>
        )}

        {isTechnician && (
          <>
            <Link
              to="/tecnico/fila"
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <Inbox className="h-5 w-5" />
                </span>
                {queueCount !== null && (
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                    {queueCount} na fila
                  </span>
                )}
              </div>
              <h2 className="mt-4 font-semibold text-slate-900">Fila de Novas OS</h2>
              <p className="mt-1 text-sm text-slate-600">
                Visualize e assuma chamados abertos aguardando atendimento técnico.
              </p>
            </Link>

            <Link
              to="/tecnico/atendimentos"
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-slate-100 p-2 text-slate-700">
                  <Wrench className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:text-blue-600" />
              </div>
              <h2 className="mt-4 font-semibold text-slate-900">Atendimentos</h2>
              <p className="mt-1 text-sm text-slate-600">
                Gerencie diagnósticos, orçamentos, pagamentos e finalização de OS.
              </p>
            </Link>
          </>
        )}

        {isAdmin && (
          <Link
            to="/admin/usuarios"
            className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-slate-100 p-2 text-slate-700">
                <Users className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:text-blue-600" />
            </div>
            <h2 className="mt-4 font-semibold text-slate-900">Gerenciar Usuários</h2>
            <p className="mt-1 text-sm text-slate-600">
              Consulte dados cadastrais e ative ou desative contas de usuários.
            </p>
          </Link>
        )}

        <Link
          to="/servicos"
          className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-lg bg-slate-100 p-2 text-slate-700">
              <Wrench className="h-5 w-5" />
            </span>
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:text-blue-600" />
          </div>
          <h2 className="mt-4 font-semibold text-slate-900">Catálogo de Serviços</h2>
          <p className="mt-1 text-sm text-slate-600">
            Consulte os serviços de manutenção disponíveis e valores praticados.
          </p>
        </Link>

        <Link
          to="/perfil"
          className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-lg bg-slate-100 p-2 text-slate-700">
              <UserIcon className="h-5 w-5" />
            </span>
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:text-blue-600" />
          </div>
          <h2 className="mt-4 font-semibold text-slate-900">Meu Perfil</h2>
          <p className="mt-1 text-sm text-slate-600">
            Atualize seus dados cadastrais, telefone, endereço e configurações de segurança.
          </p>
        </Link>
      </section>

      {(isClient || isTechnician) && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              {isTechnician ? 'Últimos Atendimentos' : 'Minhas Últimas Solicitações'}
            </h2>
            <Link
              to={isTechnician ? '/tecnico/atendimentos' : '/solicitacoes'}
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Ver todas
            </Link>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              Carregando resumo...
            </div>
          ) : recentRequests.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Nenhuma ordem de serviço recente.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200">
              {recentRequests.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-slate-900">{item.protocol}</span>
                      <ServiceRequestStatusBadge status={item.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {EQUIPMENT_LABELS[item.equipmentType]} — {item.brandModel} •{' '}
                      {formatDateTime(item.createdAt)}
                    </p>
                  </div>

                  <Link
                    to={
                      isTechnician
                        ? `/tecnico/atendimentos/${item.id}`
                        : `/solicitacoes/${item.id}`
                    }
                    className="inline-flex items-center self-start rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:self-auto"
                  >
                    Abrir
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
