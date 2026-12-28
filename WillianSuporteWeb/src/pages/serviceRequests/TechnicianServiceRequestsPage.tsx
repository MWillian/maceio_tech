import { ChevronLeft, ChevronRight, Inbox, Loader2, RotateCcw, Search, Wrench } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { ServiceRequestStatusBadge } from '../../components/ServiceRequestStatusBadge';
import { extractErrorMessages } from '../../services/authService';
import {
  serviceRequestService,
  type ServiceRequestFilters,
  type ServiceRequestItemDto,
} from '../../services/serviceRequestService';
import {
  EquipmentType,
  ServiceRequestStatus,
  type EquipmentTypeValue,
  type ServiceRequestStatusValue,
} from '../../types/enums';
import { EQUIPMENT_LABELS, STATUS_LABELS, formatDateTime } from '../../utils/serviceRequestLabels';

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none';

const PAGE_SIZE = 10;

export function TechnicianServiceRequestsPage() {
  const [items, setItems] = useState<ServiceRequestItemDto[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  const [protocol, setProtocol] = useState('');
  const [status, setStatus] = useState<string>('');
  const [equipmentType, setEquipmentType] = useState<string>('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const loadAttendances = useCallback(async () => {
    setIsLoading(true);
    setErrors([]);

    const filters: ServiceRequestFilters = {
      page,
      pageSize: PAGE_SIZE,
      sortBy,
      sortDirection,
    };

    if (protocol.trim()) filters.protocol = protocol.trim();
    if (status !== '') filters.status = Number(status) as ServiceRequestStatusValue;
    if (equipmentType !== '') filters.equipmentType = Number(equipmentType) as EquipmentTypeValue;

    try {
      const result = await serviceRequestService.getServiceRequests(filters);
      setItems(result.items);
      setTotalCount(result.totalCount);
    } catch (error) {
      setErrors(extractErrorMessages(error));
    } finally {
      setIsLoading(false);
    }
  }, [page, protocol, status, equipmentType, sortBy, sortDirection]);

  useEffect(() => {
    void loadAttendances();
  }, [loadAttendances]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const handleResetFilters = () => {
    setProtocol('');
    setStatus('');
    setEquipmentType('');
    setSortBy('createdAt');
    setSortDirection('desc');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Atendimentos Técnicos</h1>
          <p className="mt-1 text-sm text-slate-600">
            Gerencie as ordens de serviço sob sua responsabilidade.
          </p>
        </div>

        <Link
          to="/tecnico/fila"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Inbox className="h-4 w-4" />
          Fila de Novas OS
        </Link>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="tech-filter-protocol" className="block text-xs font-medium text-slate-600">
              Protocolo
            </label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-slate-400" />
              <input
                id="tech-filter-protocol"
                type="text"
                value={protocol}
                onChange={(e) => {
                  setProtocol(e.target.value);
                  setPage(1);
                }}
                placeholder="Ex: OS-2026"
                className={`${INPUT_CLASS} pl-8`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="tech-filter-status" className="block text-xs font-medium text-slate-600">
              Status
            </label>
            <select
              id="tech-filter-status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className={`${INPUT_CLASS} mt-1`}
            >
              <option value="">Todos</option>
              {Object.values(ServiceRequestStatus).map((value) => (
                <option key={value} value={value}>
                  {STATUS_LABELS[value]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tech-filter-equipment"
              className="block text-xs font-medium text-slate-600"
            >
              Equipamento
            </label>
            <select
              id="tech-filter-equipment"
              value={equipmentType}
              onChange={(e) => {
                setEquipmentType(e.target.value);
                setPage(1);
              }}
              className={`${INPUT_CLASS} mt-1`}
            >
              <option value="">Todos</option>
              {Object.values(EquipmentType).map((value) => (
                <option key={value} value={value}>
                  {EQUIPMENT_LABELS[value]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tech-filter-sort" className="block text-xs font-medium text-slate-600">
              Ordenar por
            </label>
            <select
              id="tech-filter-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className={`${INPUT_CLASS} mt-1`}
            >
              <option value="createdAt">Data de abertura</option>
              <option value="status">Status</option>
              <option value="protocol">Protocolo</option>
              <option value="equipmentType">Equipamento</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="tech-filter-direction"
              className="block text-xs font-medium text-slate-600"
            >
              Direção
            </label>
            <div className="mt-1 flex gap-2">
              <select
                id="tech-filter-direction"
                value={sortDirection}
                onChange={(e) => {
                  setSortDirection(e.target.value as 'asc' | 'desc');
                  setPage(1);
                }}
                className={INPUT_CLASS}
              >
                <option value="desc">Mais recentes</option>
                <option value="asc">Mais antigos</option>
              </select>

              <button
                type="button"
                onClick={handleResetFilters}
                title="Limpar filtros"
                aria-label="Limpar filtros"
                className="inline-flex shrink-0 items-center justify-center rounded-lg border border-slate-300 px-2.5 text-slate-600 hover:bg-slate-100"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <ApiErrorAlert messages={errors} />

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
            Carregando atendimentos...
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <Wrench className="h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-800">
              Nenhum atendimento encontrado
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Ajuste os filtros ou aceite novas solicitações na fila.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium tracking-wide text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-3">Protocolo</th>
                    <th className="px-4 py-3">Equipamento</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Orçamento</th>
                    <th className="px-4 py-3">Pagamento</th>
                    <th className="px-4 py-3">Abertura</th>
                    <th className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-medium text-slate-900">{item.protocol}</td>
                      <td className="px-4 py-3 text-slate-700">
                        <div>{EQUIPMENT_LABELS[item.equipmentType]}</div>
                        <div className="text-xs text-slate-500">{item.brandModel}</div>
                      </td>
                      <td className="px-4 py-3">
                        <ServiceRequestStatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {item.acceptedAt ? 'Aprovado' : 'Pendente'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {item.isPaid ? 'Pago' : 'Pendente'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatDateTime(item.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/tecnico/atendimentos/${item.id}`}
                          className="inline-flex items-center rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Gerenciar OS
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <span>
                Página {page} de {totalPages} ({totalCount} registros)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                  Próxima
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
