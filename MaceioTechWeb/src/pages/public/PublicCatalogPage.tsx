import { ArrowRight, Loader2, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { SeoHead } from '../../components/SeoHead';
import {
  maintenanceService,
  type MaintenanceServiceDto,
  type MaintenanceServiceFilters,
} from '../../services/maintenanceService';
import { extractErrorMessages } from '../../services/authService';
import {
  MaintenanceServiceCategory,
  type MaintenanceServiceCategoryValue,
} from '../../types/enums';
import { MAINTENANCE_CATEGORY_LABELS, formatCurrency } from '../../utils/serviceRequestLabels';

export function PublicCatalogPage() {
  const [services, setServices] = useState<MaintenanceServiceDto[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  const loadServices = useCallback(async (nameFilter: string, categoryFilter: string) => {
    setIsLoading(true);
    setErrors([]);
    try {
      const filters: MaintenanceServiceFilters = {
        page: 1,
        pageSize: 50,
        isActive: true,
      };
      if (nameFilter.trim()) {
        filters.name = nameFilter.trim();
      }
      if (categoryFilter !== '') {
        filters.category = Number(categoryFilter) as MaintenanceServiceCategoryValue;
      }
      const response = await maintenanceService.getAll(filters);
      setServices(response.items);
    } catch (error) {
      setErrors(extractErrorMessages(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadServices('', '');
  }, [loadServices]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void loadServices(search, category);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SeoHead
        title="Catálogo de Serviços — MaceioTech"
        description="Consulte serviços de manutenção, montagem, troca de peças e diagnóstico técnico em Maceió-AL."
        path="/catalogo"
      />
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">
          Catálogo Público de Serviços
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Consulte os serviços disponíveis e valores de referência. Para abrir uma Ordem de Serviço,
          acesse sua conta ou cadastre-se gratuitamente.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-4"
      >
        <div className="sm:col-span-2">
          <label htmlFor="catalog-search" className="block text-xs font-medium text-slate-600">
            Buscar por nome
          </label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              id="catalog-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ex.: Formatação, SSD, Limpeza..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="catalog-category" className="block text-xs font-medium text-slate-600">
            Categoria
          </label>
          <select
            id="catalog-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Todas as categorias</option>
            {Object.values(MaintenanceServiceCategory).map((value) => (
              <option key={value} value={value}>
                {MAINTENANCE_CATEGORY_LABELS[value]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Filtrar
          </button>
        </div>
      </form>

      <div className="mt-6">
        <ApiErrorAlert messages={errors} />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
          Carregando serviços disponíveis...
        </div>
      ) : services.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
          Nenhum serviço encontrado para os filtros informados.
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article
              key={service.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div>
                <span className="inline-block rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                  {MAINTENANCE_CATEGORY_LABELS[service.category]}
                </span>
                <h2 className="mt-3 text-base font-semibold text-slate-900">{service.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{service.description}</p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <span className="block text-xs text-slate-500">Valor de referência</span>
                  <span className="text-base font-semibold text-slate-900">
                    {formatCurrency(service.price)}
                  </span>
                </div>
                <Link
                  to="/cadastro"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Solicitar Serviço
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
