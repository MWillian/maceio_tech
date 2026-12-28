import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { AuthLayout } from '../../components/AuthLayout';
import { authService, extractErrorMessages, type RegisterUserRequest } from '../../services/authService';

interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
  cpf: string;
  logradouro: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

const INPUT_CLASS =
  'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none';

export function RegisterPage() {
  const [apiErrors, setApiErrors] = useState<string[]>([]);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      phoneNumber: '',
      cpf: '',
      logradouro: '',
      numero: '',
      bairro: '',
      cidade: '',
      estado: '',
      cep: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setApiErrors([]);

    const addressFields = [
      values.logradouro.trim(),
      values.numero.trim(),
      values.bairro.trim(),
      values.cidade.trim(),
      values.estado.trim(),
      values.cep.trim(),
    ];
    const filledAddressCount = addressFields.filter(Boolean).length;
    if (filledAddressCount > 0 && filledAddressCount < addressFields.length) {
      setError('cep', {
        type: 'manual',
        message: 'Informe todos os campos do endereço ou deixe todos vazios.',
      });
      return;
    }

    const payload: RegisterUserRequest = {
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      ...(values.phoneNumber.trim() ? { phoneNumber: values.phoneNumber.trim() } : {}),
      ...(values.cpf.trim() ? { cpf: values.cpf.trim() } : {}),
      ...(filledAddressCount === addressFields.length
        ? {
            logradouro: values.logradouro.trim(),
            numero: values.numero.trim(),
            bairro: values.bairro.trim(),
            cidade: values.cidade.trim(),
            estado: values.estado.trim().toUpperCase(),
            cep: values.cep.trim(),
          }
        : {}),
    };

    try {
      const response = await authService.registerUser(payload);
      setRegisteredEmail(response.email);
    } catch (error) {
      setApiErrors(extractErrorMessages(error));
    }
  };

  if (registeredEmail) {
    return (
      <AuthLayout title="Cadastro realizado" subtitle="Confirme seu e-mail para continuar">
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-sm text-slate-600">
            Enviamos um link de confirmação para{' '}
            <span className="font-medium text-slate-900">{registeredEmail}</span>. Confirme sua
            conta antes de fazer login.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Link
              to="/login"
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Ir para o Login
            </Link>
            <Link
              to="/reenviar-confirmacao"
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              Não recebeu? Reenviar confirmação
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Criar conta" subtitle="Cadastre-se no WillianSuporte">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <ApiErrorAlert messages={apiErrors} />

        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-700">
            Nome completo *
          </label>
          <input
            id="name"
            type="text"
            className={INPUT_CLASS}
            {...register('name', {
              required: 'Informe seu nome.',
              maxLength: { value: 70, message: 'O nome deve ter no máximo 70 caracteres.' },
            })}
          />
          {errors.name ? <p className="mt-1 text-xs text-red-600">{errors.name.message}</p> : null}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700">
            E-mail *
          </label>
          <input
            id="email"
            type="email"
            className={INPUT_CLASS}
            {...register('email', {
              required: 'Informe seu e-mail.',
              maxLength: { value: 40, message: 'O e-mail deve ter no máximo 40 caracteres.' },
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Informe um e-mail válido.',
              },
            })}
          />
          {errors.email ? (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-700">
            Senha *
          </label>
          <input
            id="password"
            type="password"
            className={INPUT_CLASS}
            {...register('password', {
              required: 'Informe uma senha.',
              minLength: { value: 8, message: 'A senha deve ter pelo menos 8 caracteres.' },
              maxLength: { value: 40, message: 'A senha deve ter no máximo 40 caracteres.' },
            })}
          />
          {errors.password ? (
            <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="phoneNumber" className="block text-sm font-medium text-slate-700">
              Telefone (opcional)
            </label>
            <input
              id="phoneNumber"
              type="text"
              placeholder="11999999999"
              className={INPUT_CLASS}
              {...register('phoneNumber', {
                validate: (val) =>
                  !val.trim() ||
                  (val.trim().length === 11 && /^\d{11}$/.test(val.trim())) ||
                  'Informe 11 dígitos numéricos.',
              })}
            />
            {errors.phoneNumber ? (
              <p className="mt-1 text-xs text-red-600">{errors.phoneNumber.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="cpf" className="block text-sm font-medium text-slate-700">
              CPF (opcional)
            </label>
            <input
              id="cpf"
              type="text"
              placeholder="000.000.000-00"
              className={INPUT_CLASS}
              {...register('cpf', {
                validate: (val) =>
                  !val.trim() ||
                  (val.trim().length >= 11 && val.trim().length <= 14) ||
                  'CPF deve ter entre 11 e 14 caracteres.',
              })}
            />
            {errors.cpf ? <p className="mt-1 text-xs text-red-600">{errors.cpf.message}</p> : null}
          </div>
        </div>

        <fieldset className="space-y-3 rounded-lg border border-slate-200 p-3">
          <legend className="px-1 text-xs font-medium text-slate-500">
            Endereço (opcional — preencha todos os campos se informar)
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="logradouro" className="block text-xs font-medium text-slate-700">
                Logradouro
              </label>
              <input
                id="logradouro"
                type="text"
                className={INPUT_CLASS}
                {...register('logradouro', { maxLength: 120 })}
              />
            </div>
            <div>
              <label htmlFor="numero" className="block text-xs font-medium text-slate-700">
                Número
              </label>
              <input
                id="numero"
                type="text"
                className={INPUT_CLASS}
                {...register('numero', { maxLength: 20 })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="bairro" className="block text-xs font-medium text-slate-700">
                Bairro
              </label>
              <input
                id="bairro"
                type="text"
                className={INPUT_CLASS}
                {...register('bairro', { maxLength: 80 })}
              />
            </div>
            <div>
              <label htmlFor="cidade" className="block text-xs font-medium text-slate-700">
                Cidade
              </label>
              <input
                id="cidade"
                type="text"
                className={INPUT_CLASS}
                {...register('cidade', { maxLength: 80 })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="estado" className="block text-xs font-medium text-slate-700">
                UF
              </label>
              <input
                id="estado"
                type="text"
                maxLength={2}
                placeholder="SP"
                className={INPUT_CLASS}
                {...register('estado', {
                  validate: (val) =>
                    !val.trim() || val.trim().length === 2 || 'UF deve ter 2 letras.',
                })}
              />
              {errors.estado ? (
                <p className="mt-1 text-xs text-red-600">{errors.estado.message}</p>
              ) : null}
            </div>
            <div>
              <label htmlFor="cep" className="block text-xs font-medium text-slate-700">
                CEP
              </label>
              <input
                id="cep"
                type="text"
                placeholder="01001-000"
                className={INPUT_CLASS}
                {...register('cep', {
                  validate: (val) =>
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
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Cadastrando...' : 'Criar conta'}
        </button>
      </form>

      <p className="mt-6 border-t border-slate-200 pt-4 text-center text-sm text-slate-600">
        Já tem conta?{' '}
        <Link to="/login" className="font-medium text-blue-600 hover:underline">
          Entrar
        </Link>
      </p>
    </AuthLayout>
  );
}
