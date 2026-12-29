import { MailCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { ApiErrorAlert } from './ApiErrorAlert';
import { AuthLayout } from './AuthLayout';
import { extractErrorMessages, type MessageResponse } from '../services/authService';

interface EmailOnlyAuthPageProps {
  title: string;
  subtitle: string;
  submitLabel: string;
  submittingLabel: string;
  onSubmitEmail: (email: string) => Promise<MessageResponse>;
}

interface EmailFormValues {
  email: string;
}

export function EmailOnlyAuthPage({
  title,
  subtitle,
  submitLabel,
  submittingLabel,
  onSubmitEmail,
}: EmailOnlyAuthPageProps) {
  const [apiErrors, setApiErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailFormValues>({
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: EmailFormValues) => {
    setApiErrors([]);
    setSuccessMessage(null);
    try {
      const response = await onSubmitEmail(values.email.trim());
      setSuccessMessage(response.message);
    } catch (error) {
      setApiErrors(extractErrorMessages(error));
    }
  };

  return (
    <AuthLayout title={title} subtitle={subtitle}>
      {successMessage ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <MailCheck className="h-6 w-6" />
          </div>
          <p className="text-sm text-slate-700">{successMessage}</p>
          <Link
            to="/login"
            className="inline-block w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Voltar para o Login
          </Link>
        </div>
      ) : (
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

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? submittingLabel : submitLabel}
          </button>

          <p className="pt-2 text-center text-sm text-slate-600">
            <Link to="/login" className="font-medium text-blue-600 hover:underline">
              Voltar para o Login
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
