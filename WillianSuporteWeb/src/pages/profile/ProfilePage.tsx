import { AlertTriangle, CheckCircle2, Loader2, Shield, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { useAuth } from '../../contexts/AuthContext';
import { extractErrorMessages } from '../../services/authService';
import {
  profileFromUpdateResponse,
  userService,
  type UpdateUserRequest,
  type UserProfile,
} from '../../services/userService';

interface ProfileFormValues {
  name: string;
  phoneNumber: string;
  clearPhoneNumber: boolean;
  cpf: string;
  clearCpf: boolean;
  logradouro: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
  clearAddress: boolean;
}

const INPUT_CLASS =
  'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400';

function toFormValues(profile: UserProfile): ProfileFormValues {
  return {
    name: profile.name,
    phoneNumber: profile.phoneNumber ?? '',
    clearPhoneNumber: false,
    cpf: profile.cpf ?? '',
    clearCpf: false,
    logradouro: profile.address?.logradouro ?? '',
    numero: profile.address?.numero ?? '',
    bairro: profile.address?.bairro ?? '',
    cidade: profile.address?.cidade ?? '',
    estado: profile.address?.estado ?? '',
    cep: profile.address?.cep ?? '',
    clearAddress: false,
  };
}

export function ProfilePage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [submitErrors, setSubmitErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [deactivateErrors, setDeactivateErrors] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    defaultValues: {
      name: '',
      phoneNumber: '',
      clearPhoneNumber: false,
      cpf: '',
      clearCpf: false,
      logradouro: '',
      numero: '',
      bairro: '',
      cidade: '',
      estado: '',
      cep: '',
      clearAddress: false,
    },
  });

  const clearPhoneNumber = watch('clearPhoneNumber');
  const clearCpf = watch('clearCpf');
  const clearAddress = watch('clearAddress');

  useEffect(() => {
    let cancelled = false;
    void userService
      .getMe()
      .then((data) => {
        if (!cancelled) {
          setProfile(data);
          reset(toFormValues(data));
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadErrors(extractErrorMessages(error));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reset]);

  const onSubmit = async (values: ProfileFormValues) => {
    if (!profile) return;
    setSubmitErrors([]);
    setSuccessMessage(null);

    const addressFields = [
      values.logradouro.trim(),
      values.numero.trim(),
      values.bairro.trim(),
      values.cidade.trim(),
      values.estado.trim(),
      values.cep.trim(),
    ];
    const filledAddressCount = addressFields.filter(Boolean).length;

    if (!values.clearAddress && !profile.address && filledAddressCount > 0 && filledAddressCount < 6) {
      setError('cep', {
        type: 'manual',
        message: 'Para cadastrar um endereço, preencha todos os campos.',
      });
      return;
    }

    const payload: UpdateUserRequest = {
      ...(values.name.trim() ? { name: values.name.trim() } : {}),
      clearPhoneNumber: values.clearPhoneNumber,
      ...(values.clearPhoneNumber || !values.phoneNumber.trim()
        ? {}
        : { phoneNumber: values.phoneNumber.trim() }),
      clearCpf: values.clearCpf,
      ...(values.clearCpf || !values.cpf.trim() ? {} : { cpf: values.cpf.trim() }),
      clearAddress: values.clearAddress,
      ...(!values.clearAddress && filledAddressCount > 0
        ? {
            ...(values.logradouro.trim() ? { logradouro: values.logradouro.trim() } : {}),
            ...(values.numero.trim() ? { numero: values.numero.trim() } : {}),
            ...(values.bairro.trim() ? { bairro: values.bairro.trim() } : {}),
            ...(values.cidade.trim() ? { cidade: values.cidade.trim() } : {}),
            ...(values.estado.trim() ? { estado: values.estado.trim().toUpperCase() } : {}),
            ...(values.cep.trim() ? { cep: values.cep.trim() } : {}),
          }
        : {}),
    };

    try {
      const updated = await userService.updateMe(payload);
      const nextProfile = profileFromUpdateResponse(profile.id, updated);
      setProfile(nextProfile);
      reset(toFormValues(nextProfile));
      setSuccessMessage('Perfil atualizado com sucesso.');
    } catch (error) {
      setSubmitErrors(extractErrorMessages(error));
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
        <span>Carregando dados do perfil...</span>
      </div>
    );
  }

  if (loadErrors.length > 0 && !profile) {
    return (
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-semibold text-slate-900">Meu Perfil</h1>
        <ApiErrorAlert messages={loadErrors} />
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Meu Perfil</h1>
          <p className="text-sm text-slate-600">Visualize e gerencie seus dados cadastrais.</p>
        </div>

        <Link
          to="/perfil/seguranca"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Shield className="h-4 w-4 text-blue-600" />
          Segurança (Senha e E-mail)
        </Link>
      </div>

      {!profile.cpf ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            Você ainda não possui um CPF cadastrado. Informe seu CPF no cadastro para poder abrir
            solicitações de serviço.
          </p>
        </div>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">Dados Cadastrais</h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Nome</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{profile.name}</dd>
          </div>
          <div>
            <dt className="text-slate-500">E-mail</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{profile.email}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Telefone</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {profile.phoneNumber ?? 'Não informado'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">CPF</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{profile.cpf ?? 'Não informado'}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-slate-500">Endereço</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {profile.address
                ? `${profile.address.logradouro}, ${profile.address.numero} - ${profile.address.bairro}, ${profile.address.cidade}/${profile.address.estado} (${profile.address.cep})`
                : 'Não informado'}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">Editar Perfil</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4" noValidate>
          <ApiErrorAlert messages={submitErrors} />

          {successMessage ? (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          ) : null}

          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-700">
              Nome completo
            </label>
            <input
              id="profile-name"
              type="text"
              className={INPUT_CLASS}
              {...register('name', {
                validate: (val) => {
                  const trimmed = val.trim();
                  if (!trimmed) return true;
                  if (trimmed.length < 10 || trimmed.length > 70) {
                    return 'O nome deve ter entre 10 e 70 caracteres.';
                  }
                  return true;
                },
              })}
            />
            {errors.name ? (
              <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-phone" className="block text-sm font-medium text-slate-700">
                Telefone
              </label>
              <input
                id="profile-phone"
                type="text"
                disabled={clearPhoneNumber}
                placeholder="11999999999"
                className={INPUT_CLASS}
                {...register('phoneNumber', {
                  validate: (val) => {
                    if (clearPhoneNumber || !val.trim()) return true;
                    return (
                      /^\d{11}$/.test(val.trim()) || 'Telefone deve conter 11 dígitos numéricos.'
                    );
                  },
                })}
              />
              <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-slate-600">
                <input type="checkbox" {...register('clearPhoneNumber')} />
                Remover telefone cadastrado
              </label>
              {errors.phoneNumber ? (
                <p className="mt-1 text-xs text-red-600">{errors.phoneNumber.message}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="profile-cpf" className="block text-sm font-medium text-slate-700">
                CPF
              </label>
              <input
                id="profile-cpf"
                type="text"
                disabled={clearCpf}
                placeholder="000.000.000-00"
                className={INPUT_CLASS}
                {...register('cpf', {
                  validate: (val) => {
                    if (clearCpf || !val.trim()) return true;
                    const len = val.trim().length;
                    return (
                      (len >= 11 && len <= 14) || 'CPF deve ter entre 11 e 14 caracteres.'
                    );
                  },
                })}
              />
              <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-slate-600">
                <input type="checkbox" {...register('clearCpf')} />
                Remover CPF cadastrado
              </label>
              {errors.cpf ? (
                <p className="mt-1 text-xs text-red-600">{errors.cpf.message}</p>
              ) : null}
            </div>
          </div>

          <fieldset className="space-y-3 rounded-lg border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <legend className="text-sm font-medium text-slate-700">Endereço</legend>
              <label className="inline-flex items-center gap-2 text-xs text-slate-600">
                <input type="checkbox" {...register('clearAddress')} />
                Remover endereço cadastrado
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="profile-logradouro" className="block text-xs font-medium text-slate-700">
                  Logradouro
                </label>
                <input
                  id="profile-logradouro"
                  type="text"
                  disabled={clearAddress}
                  className={INPUT_CLASS}
                  {...register('logradouro', { maxLength: 120 })}
                />
              </div>
              <div>
                <label htmlFor="profile-numero" className="block text-xs font-medium text-slate-700">
                  Número
                </label>
                <input
                  id="profile-numero"
                  type="text"
                  disabled={clearAddress}
                  className={INPUT_CLASS}
                  {...register('numero', { maxLength: 20 })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-bairro" className="block text-xs font-medium text-slate-700">
                  Bairro
                </label>
                <input
                  id="profile-bairro"
                  type="text"
                  disabled={clearAddress}
                  className={INPUT_CLASS}
                  {...register('bairro', { maxLength: 80 })}
                />
              </div>
              <div>
                <label htmlFor="profile-cidade" className="block text-xs font-medium text-slate-700">
                  Cidade
                </label>
                <input
                  id="profile-cidade"
                  type="text"
                  disabled={clearAddress}
                  className={INPUT_CLASS}
                  {...register('cidade', { maxLength: 80 })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="profile-estado" className="block text-xs font-medium text-slate-700">
                  UF
                </label>
                <input
                  id="profile-estado"
                  type="text"
                  maxLength={2}
                  disabled={clearAddress}
                  className={INPUT_CLASS}
                  {...register('estado', {
                    validate: (val) =>
                      clearAddress || !val.trim() || val.trim().length === 2 || 'UF deve ter 2 letras.',
                  })}
                />
                {errors.estado ? (
                  <p className="mt-1 text-xs text-red-600">{errors.estado.message}</p>
                ) : null}
              </div>
              <div>
                <label htmlFor="profile-cep" className="block text-xs font-medium text-slate-700">
                  CEP
                </label>
                <input
                  id="profile-cep"
                  type="text"
                  disabled={clearAddress}
                  className={INPUT_CLASS}
                  {...register('cep', {
                    validate: (val) =>
                      clearAddress ||
                      !val.trim() ||
                      (val.trim().length >= 8 && val.trim().length <= 9) ||
                      'CEP inválido.',
                  })}
                />
                {errors.cep ? (
                  <p className="mt-1 text-xs text-red-600">{errors.cep.message}</p>
                ) : null}
              </div>
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-red-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-red-700">Zona de Perigo</h2>
        <p className="mt-1 text-sm text-slate-600">
          Ao desativar sua conta, todas as suas sessões serão encerradas e você não poderá acessar o
          sistema até que um administrador a reative.
        </p>

        <div className="mt-4">
          <button
            type="button"
            onClick={() => {
              setDeactivateErrors([]);
              setIsDeactivateModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
          >
            <Trash2 className="h-4 w-4" />
            Desativar minha conta
          </button>
        </div>
      </section>

      {isDeactivateModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="deactivate-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
            <h3 id="deactivate-modal-title" className="text-lg font-semibold text-slate-900">
              Confirmar desativação da conta
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Tem certeza que deseja desativar sua conta? Esta ação encerrará sua sessão atual
              imediatamente.
            </p>

            <div className="mt-4">
              <ApiErrorAlert messages={deactivateErrors} />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeactivating}
                onClick={() => setIsDeactivateModalOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isDeactivating}
                onClick={async () => {
                  setDeactivateErrors([]);
                  setIsDeactivating(true);
                  try {
                    await userService.deactivateMe();
                    await logout();
                    navigate('/login', { replace: true });
                  } catch (error) {
                    setDeactivateErrors(extractErrorMessages(error));
                  } finally {
                    setIsDeactivating(false);
                  }
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {isDeactivating ? 'Desativando...' : 'Confirmar desativação'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
