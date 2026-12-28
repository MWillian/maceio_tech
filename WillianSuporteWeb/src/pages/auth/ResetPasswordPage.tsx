import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { AuthLayout } from '../../components/AuthLayout';
import { authService, extractErrorMessages } from '../../services/authService';

interface ResetPasswordFormValues {
  newPassword: string;
  confirmPassword: string;
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';

  const [apiErrors, setApiErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const newPasswordValue = watch('newPassword');

  if (!token) {
    return (
      <AuthLayout title="Redefinir Senha">
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <ApiErrorAlert messages={['Link de redefinição inválido ou token ausente.']} />
          <Link
            to="/esqueci-senha"
            className="inline-block w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Solicitar novo link
          </Link>
        </div>
      </AuthLayout>
    );
  }

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setApiErrors([]);
    try {
      const response = await authService.resetPassword(token, values.newPassword);
      setSuccessMessage(response.message);
    } catch (error) {
      setApiErrors(extractErrorMessages(error));
    }
  };

  if (successMessage) {
    return (
      <AuthLayout title="Senha redefinida">
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-sm text-slate-700">{successMessage}</p>
          <Link
            to="/login"
            className="inline-block w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Ir para o Login
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Redefinir Senha" subtitle="Escolha uma nova senha para sua conta">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <ApiErrorAlert messages={apiErrors} />

        <div>
          <label htmlFor="newPassword" className="block text-sm font-medium text-slate-700">
            Nova senha
          </label>
          <input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            {...register('newPassword', {
              required: 'Informe a nova senha.',
              minLength: { value: 8, message: 'A nova senha deve ter pelo menos 8 caracteres.' },
              maxLength: { value: 40, message: 'A nova senha deve ter no máximo 40 caracteres.' },
            })}
          />
          {errors.newPassword ? (
            <p className="mt-1 text-xs text-red-600">{errors.newPassword.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700">
            Confirmar nova senha
          </label>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            {...register('confirmPassword', {
              required: 'Confirme a nova senha.',
              validate: (val) => val === newPasswordValue || 'As senhas não coincidem.',
            })}
          />
          {errors.confirmPassword ? (
            <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Salvando...' : 'Redefinir senha'}
        </button>
      </form>
    </AuthLayout>
  );
}
