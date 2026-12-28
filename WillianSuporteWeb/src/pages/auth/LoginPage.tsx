import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { AuthLayout } from '../../components/AuthLayout';
import { useAuth } from '../../contexts/AuthContext';
import { extractErrorMessages } from '../../services/authService';

interface LoginFormValues {
  email: string;
  password: string;
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [apiErrors, setApiErrors] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setApiErrors([]);
    try {
      await login(values.email.trim(), values.password);
      navigate('/', { replace: true });
    } catch (error) {
      setApiErrors(extractErrorMessages(error));
    }
  };

  return (
    <AuthLayout title="Entrar" subtitle="Acesse sua conta do WillianSuporte">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <ApiErrorAlert messages={apiErrors} />

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            {...register('email', {
              required: 'Informe seu e-mail.',
              maxLength: { value: 150, message: 'O e-mail deve ter no máximo 150 caracteres.' },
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
            Senha
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            {...register('password', {
              required: 'Informe sua senha.',
              minLength: { value: 8, message: 'A senha deve ter pelo menos 8 caracteres.' },
              maxLength: { value: 40, message: 'A senha deve ter no máximo 40 caracteres.' },
            })}
          />
          {errors.password ? (
            <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <div className="mt-6 space-y-2 border-t border-slate-200 pt-4 text-center text-sm text-slate-600">
        <p>
          Não tem uma conta?{' '}
          <Link to="/cadastro" className="font-medium text-blue-600 hover:underline">
            Cadastre-se
          </Link>
        </p>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
          <Link to="/esqueci-senha" className="text-slate-600 hover:text-blue-600 hover:underline">
            Esqueci minha senha
          </Link>
          <Link
            to="/reenviar-confirmacao"
            className="text-slate-600 hover:text-blue-600 hover:underline"
          >
            Reenviar confirmação de e-mail
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
