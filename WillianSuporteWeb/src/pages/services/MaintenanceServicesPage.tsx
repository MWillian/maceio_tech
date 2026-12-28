import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Search,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { useAuth } from '../../contexts/AuthContext';
import { extractErrorMessages } from '../../services/authService';
import {
  maintenanceService,
  type MaintenanceServiceDto,
  type MaintenanceServiceFilters,
} from '../../services/maintenanceService';
import {
  AccessLevels,
  MaintenanceServiceCategory,
  UserRoles,
  type MaintenanceServiceCategoryValue,
} from '../../types/enums';
import { MAINTENANCE_CATEGORY_LABELS, formatCurrency } from '../../utils/serviceRequestLabels';

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none';

const PAGE_SIZE = 10;

export function MaintenanceServicesPage() {
  const { user } = useAuth();
  const isTechnician = user?.role === UserRoles.Tecnico;
  const isAdmin = user?.accessLevel === AccessLevels.Admin;
  const isStaff = isTechnician || isAdmin;

  const [items, setItems] = useState<MaintenanceServiceDto[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<MaintenanceServiceDto | null>(null);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [isActive, setIsActive] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const loadServices = useCallback(async () => {
    setIsLoading(true);
    setErrors([]);

    const filters: MaintenanceServiceFilters = {
      page,
      pageSize: PAGE_SIZE,
      sortBy,
      sortDirection,
    };

    if (name.trim()) filters.name = name.trim();
    if (price.trim() && !Number.isNaN(Number(price))) filters.price = Number(price);
    if (category !== '') filters.category = Number(category) as MaintenanceServiceCategoryValue;
    if (isStaff && isActive !== '') filters.isActive = isActive === 'true';

    try {
      const result = await maintenanceService.getAll(filters);
      setItems(result.items);
      setTotalCount(result.totalCount);
    } catch (error) {
      setErrors(extractErrorMessages(error));
    } finally {
      setIsLoading(false);
    }
  }, [page, name, price, category, isActive, isStaff, sortBy, sortDirection]);

  useEffect(() => {
    void loadServices();
  }, [loadServices]);

  const handleToggleActive = async (service: MaintenanceServiceDto) => {
    setProcessingId(service.id);
    setErrors([]);
    setFeedback(null);
    try {
      if (service.isActive) {
        await maintenanceService.deactivate(service.id);
        setFeedback(`Serviço "${service.name}" desativado.`);
      } else {
        await maintenanceService.reactivate(service.id);
        setFeedback(`Serviço "${service.name}" reativado.`);
      }
      await loadServices();
    } catch (error) {
      setErrors(extractErrorMessages(error));
    } finally {
      setProcessingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteItem) return;
    setProcessingId(confirmDeleteItem.id);
    setErrors([]);
    setFeedback(null);
    try {
      await maintenanceService.remove(confirmDeleteItem.id);
      setFeedback(`Serviço "${confirmDeleteItem.name}" excluído.`);
      setConfirmDeleteItem(null);
      await loadServices();
    } catch (error) {
      setErrors(extractErrorMessages(error));
    } finally {
      setProcessingId(null);
    }
  };

  const handleResetFilters = () => {
    setName('');
    setPrice('');
    setCategory('');
    setIsActive('');
    setSortBy('name');
    setSortDirection('asc');
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Catálogo de Serviços</h1>
          <p className="mt-1 text-sm text-slate-600">
            Consulte os serviços de manutenção disponíveis e seus respectivos valores.
          </p>
        </div>

        {isTechnician && (
          <Link
            to="/servicos/novo"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Novo Serviço
          </Link>
        )}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label htmlFor="service-filter-name" className="block text-xs font-medium text-slate-600">
              Nome
            </label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-slate-400" />
              <input
                id="service-filter-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setPage(1);
                }}
                placeholder="Ex: Formatação"
                className={`${INPUT_CLASS} pl-8`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="service-filter-price"
              className="block text-xs font-medium text-slate-600"
            >
              Preço (R$)
            </label>
            <input
              id="service-filter-price"
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => {
                setPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Ex: 150"
              className={`${INPUT_CLASS} mt-1`}
            />
          </div>

          <div>
            <label
              htmlFor="service-filter-category"
              className="block text-xs font-medium text-slate-600"
            >
              Categoria
            </label>
            <select
              id="service-filter-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className={`${INPUT_CLASS} mt-1`}
            >
              <option value="">Todas</option>
              {Object.values(MaintenanceServiceCategory).map((value) => (
                <option key={value} value={value}>
                  {MAINTENANCE_CATEGORY_LABELS[value]}
                </option>
              ))}
            </select>
          </div>

          {isStaff && (
            <div>
              <label
                htmlFor="service-filter-status"
                className="block text-xs font-medium text-slate-600"
              >
                Status
              </label>
              <select
                id="service-filter-status"
                value={isActive}
                onChange={(e) => {
                  setIsActive(e.target.value);
                  setPage(1);
                }}
                className={`${INPUT_CLASS} mt-1`}
              >
                <option value="">Todos</option>
                <option value="true">Ativo</option>
                <option value="false">Inativo</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="service-filter-sort" className="block text-xs font-medium text-slate-600">
              Ordenar por
            </label>
            <select
              id="service-filter-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className={`${INPUT_CLASS} mt-1`}
            >
              <option value="name">Nome</option>
              <option value="price">Preço</option>
              <option value="category">Categoria</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="service-filter-direction"
              className="block text-xs font-medium text-slate-600"
            >
              Direção
            </label>
            <div className="mt-1 flex gap-2">
              <select
                id="service-filter-direction"
                value={sortDirection}
                onChange={(e) => {
                  setSortDirection(e.target.value as 'asc' | 'desc');
                  setPage(1);
                }}
                className={INPUT_CLASS}
              >
                <option value="asc">Crescente</option>
                <option value="desc">Decrescente</option>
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

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {feedback}
        </div>
      )}

      {confirmDeleteItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="rounded-xl border border-slate-300 bg-white p-5 shadow-md"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Confirmar exclusão do serviço &quot;{confirmDeleteItem.name}&quot;
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Esta ação removerá o serviço do catálogo permanentemente.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              disabled={processingId === confirmDeleteItem.id}
              onClick={() => setConfirmDeleteItem(null)}
              className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={processingId === confirmDeleteItem.id}
              onClick={() => void handleConfirmDelete()}
              className="rounded-lg bg-red-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              {processingId === confirmDeleteItem.id ? 'Excluindo...' : 'Confirmar exclusão'}
            </button>
          </div>
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
            Carregando catálogo de serviços...
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <Wrench className="h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-800">Nenhum serviço encontrado</p>
            <p className="mt-1 text-sm text-slate-500">
              Ajuste os filtros aplicados para visualizar os serviços.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium tracking-wide text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-3">Serviço</th>
                    <th className="px-4 py-3">Categoria</th>
                    <th className="px-4 py-3">Preço</th>
                    {isStaff && <th className="px-4 py-3">Status</th>}
                    {isStaff && <th className="px-4 py-3 text-right">Ações</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {items.map((item) => {
                    const isBusy = processingId === item.id;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">{item.name}</div>
                          <div className="text-xs text-slate-500">{item.description}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {MAINTENANCE_CATEGORY_LABELS[item.category]}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {formatCurrency(item.price)}
                        </td>
                        {isStaff && (
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                item.isActive
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                  : 'border-zinc-200 bg-zinc-100 text-zinc-600'
                              }`}
                            >
                              {item.isActive ? 'Ativo' : 'Inativo'}
                            </span>
                          </td>
                        )}
                        {isStaff && (
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Link
                                to={`/servicos/${item.id}/editar`}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Editar
                              </Link>

                              {isTechnician && (
                                <>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleToggleActive(item)}
                                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                                  >
                                    <Power className="h-3.5 w-3.5" />
                                    {item.isActive ? 'Desativar' : 'Reativar'}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => setConfirmDeleteItem(item)}
                                    className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Excluir
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <span>
                Página {page} de {totalPages} ({totalCount} serviços)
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
