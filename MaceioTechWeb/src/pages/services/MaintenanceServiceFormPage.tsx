import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { extractErrorMessages } from '../../services/authService';
import { maintenanceService } from '../../services/maintenanceService';
import {
  MaintenanceServiceCategory,
  type MaintenanceServiceCategoryValue,
} from '../../types/enums';
import { MAINTENANCE_CATEGORY_LABELS } from '../../utils/serviceRequestLabels';

interface MaintenanceServiceFormValues {
  name: string;
  description: string;
  price: string;
  category: string;
}

const INPUT_CLASS =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:bg-slate-100';

export function MaintenanceServiceFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [isLoading, setIsLoading] = useState(isEditMode);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [submitErrors, setSubmitErrors] = useState<string[]>([]);
  const [hasLoadedTarget, setHasLoadedTarget] = useState(!isEditMode);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MaintenanceServiceFormValues>({
    defaultValues: {
      name: '',
      description: '',
      price: '',
      category: String(MaintenanceServiceCategory.ManutencaoPreventiva),
    },
  });

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function loadService() {
      setIsLoading(true);
      setLoadErrors([]);
      try {
        const numericId = Number(id);
        if (Number.isNaN(numericId) || numericId <= 0) {
          throw new Error('Identificador de serviço inválido.');
        }

        const service = await maintenanceService.getById(numericId);
        if (!active) return;

        reset({
          name: service.name,
          description: service.description,
          price: String(service.price),
          category: String(service.category),
        });
        setHasLoadedTarget(true);
      } catch (error) {
        if (!active) return;
        setLoadErrors(extractErrorMessages(error));
        setHasLoadedTarget(false);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadService();
    return () => {
      active = false;
    };
  }, [id, reset]);

  const onSubmit = async (values: MaintenanceServiceFormValues) => {
    setSubmitErrors([]);
    const payload = {
      name: values.name.trim(),
      description: values.description.trim(),
      price: Number(values.price),
      category: Number(values.category) as MaintenanceServiceCategoryValue,
    };

    try {
      if (isEditMode && id) {
        await maintenanceService.update(Number(id), payload);
      } else {
        await maintenanceService.create(payload);
      }
      navigate('/servicos');
    } catch (error) {
      setSubmitErrors(extractErrorMessages(error));
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
        Carregando dados do serviço...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          to="/servicos"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para Catálogo de Serviços
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-slate-900">
          {isEditMode ? 'Editar Serviço' : 'Novo Serviço'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isEditMode
            ? 'Atualize as informações do serviço de manutenção.'
            : 'Cadastre um novo serviço no catálogo de manutenção.'}
        </p>
      </div>

      <ApiErrorAlert messages={loadErrors} />

      {hasLoadedTarget && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <ApiErrorAlert messages={submitErrors} />

          <div>
            <label htmlFor="service-name" className="block text-sm font-medium text-slate-700">
              Nome do serviço
            </label>
            <input
              id="service-name"
              type="text"
              placeholder="Ex: Formatação e backup completo"
              className={INPUT_CLASS}
              {...register('name', {
                required: 'Informe o nome do serviço.',
                validate: (value) => {
                  const len = value.trim().length;
                  if (len < 10) return 'O nome deve ter no mínimo 10 caracteres.';
                  if (len > 50) return 'O nome deve ter no máximo 50 caracteres.';
                  return true;
                },
              })}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div>
            <label
              htmlFor="service-description"
              className="block text-sm font-medium text-slate-700"
            >
              Descrição
            </label>
            <textarea
              id="service-description"
              rows={3}
              placeholder="Descreva o escopo técnico do serviço..."
              className={INPUT_CLASS}
              {...register('description', {
                required: 'Informe a descrição do serviço.',
                validate: (value) => {
                  const len = value.trim().length;
                  if (len < 10) return 'A descrição deve ter no mínimo 10 caracteres.';
                  if (len > 200) return 'A descrição deve ter no máximo 200 caracteres.';
                  return true;
                },
              })}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="service-price" className="block text-sm font-medium text-slate-700">
                Preço (R$)
              </label>
              <input
                id="service-price"
                type="number"
                step="0.01"
                min="0"
                placeholder="150.00"
                className={INPUT_CLASS}
                {...register('price', {
                  required: 'Informe o preço do serviço.',
                  validate: (value) => {
                    const num = Number(value);
                    if (Number.isNaN(num) || num <= 0) {
                      return 'O preço deve ser maior que zero.';
                    }
                    return true;
                  },
                })}
              />
              {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price.message}</p>}
            </div>

            <div>
              <label
                htmlFor="service-category"
                className="block text-sm font-medium text-slate-700"
              >
                Categoria
              </label>
              <select
                id="service-category"
                className={INPUT_CLASS}
                {...register('category', {
                  required: 'Selecione a categoria do serviço.',
                })}
              >
                {Object.values(MaintenanceServiceCategory).map((value) => (
                  <option key={value} value={value}>
                    {MAINTENANCE_CATEGORY_LABELS[value]}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-xs text-red-600">{errors.category.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link
              to="/servicos"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isEditMode ? 'Salvar Alterações' : 'Cadastrar Serviço'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
