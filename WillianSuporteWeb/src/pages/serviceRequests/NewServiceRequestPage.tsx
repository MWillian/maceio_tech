import { AlertTriangle, ArrowLeft, Loader2, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { extractErrorMessages } from '../../services/authService';
import { maintenanceService, type MaintenanceServiceDto } from '../../services/maintenanceService';
import { serviceRequestService } from '../../services/serviceRequestService';
import { userService, type UserProfile } from '../../services/userService';
import { EquipmentType, type EquipmentTypeValue } from '../../types/enums';
import { EQUIPMENT_LABELS, formatCurrency } from '../../utils/serviceRequestLabels';

interface NewServiceRequestFormValues {
  serviceId: string;
  equipmentType: string;
  brandModel: string;
  reportedProblem: string;
  requiresPickup: boolean;
  pickupLogradouro: string;
  pickupNumero: string;
  pickupBairro: string;
  pickupCidade: string;
  pickupEstado: string;
  pickupCep: string;
}

const INPUT_CLASS =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:bg-slate-100';

export function NewServiceRequestPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [services, setServices] = useState<MaintenanceServiceDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [submitErrors, setSubmitErrors] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<NewServiceRequestFormValues>({
    defaultValues: {
      serviceId: '',
      equipmentType: String(EquipmentType.Notebook),
      brandModel: '',
      reportedProblem: '',
      requiresPickup: false,
      pickupLogradouro: '',
      pickupNumero: '',
      pickupBairro: '',
      pickupCidade: '',
      pickupEstado: '',
      pickupCep: '',
    },
  });

  const requiresPickup = watch('requiresPickup');

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      setIsLoading(true);
      setLoadErrors([]);
      try {
        const [userProfile, servicesPage] = await Promise.all([
          userService.getMe(),
          maintenanceService.getAll({ page: 1, pageSize: 100 }),
        ]);

        if (!active) return;
        setProfile(userProfile);
        setServices(servicesPage.items.filter((item) => item.isActive));
      } catch (error) {
        if (!active) return;
        setLoadErrors(extractErrorMessages(error));
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  const handleUseProfileAddress = () => {
    if (!profile?.address) return;
    setValue('pickupLogradouro', profile.address.logradouro, { shouldValidate: true });
    setValue('pickupNumero', profile.address.numero, { shouldValidate: true });
    setValue('pickupBairro', profile.address.bairro, { shouldValidate: true });
    setValue('pickupCidade', profile.address.cidade, { shouldValidate: true });
    setValue('pickupEstado', profile.address.estado, { shouldValidate: true });
    setValue('pickupCep', profile.address.cep, { shouldValidate: true });
  };

  const onSubmit = async (values: NewServiceRequestFormValues) => {
    setSubmitErrors([]);
    try {
      const created = await serviceRequestService.create({
        serviceId: Number(values.serviceId),
        equipmentType: Number(values.equipmentType) as EquipmentTypeValue,
        brandModel: values.brandModel.trim(),
        reportedProblem: values.reportedProblem.trim(),
        requiresPickup: values.requiresPickup,
        ...(values.requiresPickup
          ? {
              pickupLogradouro: values.pickupLogradouro.trim(),
              pickupNumero: values.pickupNumero.trim(),
              pickupBairro: values.pickupBairro.trim(),
              pickupCidade: values.pickupCidade.trim(),
              pickupEstado: values.pickupEstado.trim().toUpperCase(),
              pickupCep: values.pickupCep.trim(),
            }
          : {}),
      });

      navigate(`/solicitacoes/${created.id}`);
    } catch (error) {
      setSubmitErrors(extractErrorMessages(error));
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
        Carregando dados para solicitação...
      </div>
    );
  }

  const missingCpf = profile !== null && !profile.cpf;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/solicitacoes"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para Minhas Solicitações
          </Link>
          <h1 className="mt-2 text-xl font-semibold text-slate-900">
            Nova Solicitação de Serviço
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Informe o equipamento, o serviço desejado e descreva o problema identificado.
          </p>
        </div>
      </div>

      <ApiErrorAlert messages={loadErrors} />

      {missingCpf ? (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <h2 className="font-semibold">CPF obrigatório para abrir uma solicitação</h2>
              <p className="mt-1 text-amber-800">
                Antes de registrar uma nova ordem de serviço, cadastre seu CPF no seu perfil.
              </p>
              <Link
                to="/perfil"
                className="mt-3 inline-flex items-center rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-amber-700"
              >
                Ir para Meu Perfil
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <ApiErrorAlert messages={submitErrors} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="serviceId" className="block text-sm font-medium text-slate-700">
                Serviço do catálogo
              </label>
              <select
                id="serviceId"
                className={INPUT_CLASS}
                {...register('serviceId', {
                  required: 'Selecione um serviço do catálogo.',
                })}
              >
                <option value="">Selecione um serviço</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} ({formatCurrency(service.price)})
                  </option>
                ))}
              </select>
              {errors.serviceId && (
                <p className="mt-1 text-xs text-red-600">{errors.serviceId.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="equipmentType" className="block text-sm font-medium text-slate-700">
                Tipo de equipamento
              </label>
              <select
                id="equipmentType"
                className={INPUT_CLASS}
                {...register('equipmentType', {
                  required: 'Selecione o tipo de equipamento.',
                })}
              >
                {Object.values(EquipmentType).map((value) => (
                  <option key={value} value={value}>
                    {EQUIPMENT_LABELS[value]}
                  </option>
                ))}
              </select>
              {errors.equipmentType && (
                <p className="mt-1 text-xs text-red-600">{errors.equipmentType.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="brandModel" className="block text-sm font-medium text-slate-700">
              Marca / Modelo
            </label>
            <input
              id="brandModel"
              type="text"
              placeholder="Ex: Dell Latitude 5420"
              className={INPUT_CLASS}
              {...register('brandModel', {
                required: 'Informe a marca e o modelo do equipamento.',
                maxLength: {
                  value: 100,
                  message: 'Marca/Modelo deve ter no máximo 100 caracteres.',
                },
              })}
            />
            {errors.brandModel && (
              <p className="mt-1 text-xs text-red-600">{errors.brandModel.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="reportedProblem" className="block text-sm font-medium text-slate-700">
              Descrição do problema
            </label>
            <textarea
              id="reportedProblem"
              rows={4}
              placeholder="Descreva os sintomas, falhas ou comportamento do equipamento..."
              className={INPUT_CLASS}
              {...register('reportedProblem', {
                required: 'Descreva o problema do equipamento.',
                maxLength: {
                  value: 1000,
                  message: 'A descrição deve ter no máximo 1000 caracteres.',
                },
              })}
            />
            {errors.reportedProblem && (
              <p className="mt-1 text-xs text-red-600">{errors.reportedProblem.message}</p>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-800">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  {...register('requiresPickup')}
                />
                Solicitar coleta do equipamento no endereço
              </label>

              {requiresPickup && profile?.address && (
                <button
                  type="button"
                  onClick={handleUseProfileAddress}
                  className="text-xs font-medium text-blue-600 hover:underline"
                >
                  Usar endereço do meu perfil
                </button>
              )}
            </div>

            {requiresPickup && (
              <div className="mt-4 grid gap-3 sm:grid-cols-6">
                <div className="sm:col-span-4">
                  <label
                    htmlFor="pickupLogradouro"
                    className="block text-xs font-medium text-slate-600"
                  >
                    Logradouro
                  </label>
                  <input
                    id="pickupLogradouro"
                    type="text"
                    className={INPUT_CLASS}
                    {...register('pickupLogradouro', {
                      validate: (v) =>
                        !requiresPickup || Boolean(v.trim()) || 'Informe o logradouro.',
                    })}
                  />
                  {errors.pickupLogradouro && (
                    <p className="mt-1 text-xs text-red-600">{errors.pickupLogradouro.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="pickupNumero" className="block text-xs font-medium text-slate-600">
                    Número
                  </label>
                  <input
                    id="pickupNumero"
                    type="text"
                    className={INPUT_CLASS}
                    {...register('pickupNumero', {
                      validate: (v) => !requiresPickup || Boolean(v.trim()) || 'Informe o número.',
                    })}
                  />
                  {errors.pickupNumero && (
                    <p className="mt-1 text-xs text-red-600">{errors.pickupNumero.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="pickupBairro" className="block text-xs font-medium text-slate-600">
                    Bairro
                  </label>
                  <input
                    id="pickupBairro"
                    type="text"
                    className={INPUT_CLASS}
                    {...register('pickupBairro', {
                      validate: (v) => !requiresPickup || Boolean(v.trim()) || 'Informe o bairro.',
                    })}
                  />
                  {errors.pickupBairro && (
                    <p className="mt-1 text-xs text-red-600">{errors.pickupBairro.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="pickupCidade" className="block text-xs font-medium text-slate-600">
                    Cidade
                  </label>
                  <input
                    id="pickupCidade"
                    type="text"
                    className={INPUT_CLASS}
                    {...register('pickupCidade', {
                      validate: (v) => !requiresPickup || Boolean(v.trim()) || 'Informe a cidade.',
                    })}
                  />
                  {errors.pickupCidade && (
                    <p className="mt-1 text-xs text-red-600">{errors.pickupCidade.message}</p>
                  )}
                </div>

                <div className="sm:col-span-1">
                  <label htmlFor="pickupEstado" className="block text-xs font-medium text-slate-600">
                    UF
                  </label>
                  <input
                    id="pickupEstado"
                    type="text"
                    maxLength={2}
                    placeholder="SP"
                    className={INPUT_CLASS}
                    {...register('pickupEstado', {
                      validate: (v) =>
                        !requiresPickup ||
                        v.trim().length === 2 ||
                        'Informe a UF com 2 letras.',
                    })}
                  />
                  {errors.pickupEstado && (
                    <p className="mt-1 text-xs text-red-600">{errors.pickupEstado.message}</p>
                  )}
                </div>

                <div className="sm:col-span-1">
                  <label htmlFor="pickupCep" className="block text-xs font-medium text-slate-600">
                    CEP
                  </label>
                  <input
                    id="pickupCep"
                    type="text"
                    maxLength={9}
                    placeholder="01001-000"
                    className={INPUT_CLASS}
                    {...register('pickupCep', {
                      validate: (v) =>
                        !requiresPickup ||
                        (v.trim().length >= 8 && v.trim().length <= 9) ||
                        'Informe um CEP válido.',
                    })}
                  />
                  {errors.pickupCep && (
                    <p className="mt-1 text-xs text-red-600">{errors.pickupCep.message}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link
              to="/solicitacoes"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Abrir Solicitação
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
