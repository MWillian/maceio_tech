import { ArrowLeft, CheckCircle2, KeyRound, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { authService, extractErrorMessages } from '../../services/authService';

interface UpdatePasswordFormValues {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

interface UpdateEmailFormValues {
  newEmail: string;
  currentPassword: string;
}

const INPUT_CLASS =
  'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none';

export function ProfileSecurityPage() {
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [emailErrors, setEmailErrors] = useState<string[]>([]);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: pwdErrors, isSubmitting: isSubmittingPassword },
  } = useForm<UpdatePasswordFormValues>({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  const {
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    reset: resetEmailForm,
    formState: { errors: mailErrors, isSubmitting: isSubmittingEmail },
  } = useForm<UpdateEmailFormValues>({
    defaultValues: {
      newEmail: '',
      currentPassword: '',
    },
  });

  const onSubmitPassword = async (values: UpdatePasswordFormValues) => {
    setPasswordErrors([]);
    setPasswordSuccess(null);
    try {
      const response = await authService.updatePasswordMe({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmNewPassword: values.confirmNewPassword,
      });
      setPasswordSuccess(response.message);
      resetPasswordForm();
    } catch (error) {
      setPasswordErrors(extractErrorMessages(error));
    }
  };

  const onSubmitEmail = async (values: UpdateEmailFormValues) => {
    setEmailErrors([]);
    setEmailSuccess(null);
    try {
      const response = await authService.updateEmailMe({
        newEmail: values.newEmail.trim(),
        currentPassword: values.currentPassword,
      });
      setEmailSuccess(response.message);
      resetEmailForm();
    } catch (error) {
      setEmailErrors(extractErrorMessages(error));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Segurança da Conta</h1>
          <p className="text-sm text-slate-600">
            Solicite a alteração da sua senha ou endereço de e-mail com confirmação por e-mail.
          </p>
        </div>

        <Link
          to="/perfil"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao Perfil
        </Link>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-blue-600" />
          <h2 className="text-base font-semibold text-slate-900">Alterar Senha</h2>
        </div>

        <form
          onSubmit={handlePasswordSubmit(onSubmitPassword)}
          className="mt-4 max-w-lg space-y-4"
          noValidate
        >
          <ApiErrorAlert messages={passwordErrors} />

          {passwordSuccess ? (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{passwordSuccess}</span>
            </div>
          ) : null}

          <div>
            <label htmlFor="currentPassword" className="block text-sm font-medium text-slate-700">
              Senha atual
            </label>
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              className={INPUT_CLASS}
              {...registerPassword('currentPassword', {
                required: 'Informe sua senha atual.',
                maxLength: { value: 40, message: 'A senha deve ter no máximo 40 caracteres.' },
              })}
            />
            {pwdErrors.currentPassword ? (
              <p className="mt-1 text-xs text-red-600">{pwdErrors.currentPassword.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-slate-700">
              Nova senha
            </label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              className={INPUT_CLASS}
              {...registerPassword('newPassword', {
                required: 'Informe a nova senha.',
                minLength: { value: 8, message: 'A nova senha deve ter pelo menos 8 caracteres.' },
                maxLength: { value: 40, message: 'A nova senha deve ter no máximo 40 caracteres.' },
                validate: (val, formValues) =>
                  val !== formValues.currentPassword ||
                  'A nova senha deve ser diferente da senha atual.',
              })}
            />
            {pwdErrors.newPassword ? (
              <p className="mt-1 text-xs text-red-600">{pwdErrors.newPassword.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="confirmNewPassword" className="block text-sm font-medium text-slate-700">
              Confirmar nova senha
            </label>
            <input
              id="confirmNewPassword"
              type="password"
              autoComplete="new-password"
              className={INPUT_CLASS}
              {...registerPassword('confirmNewPassword', {
                required: 'Confirme a nova senha.',
                validate: (val, formValues) =>
                  val === formValues.newPassword ||
                  'A nova senha e a confirmação não coincidem.',
              })}
            />
            {pwdErrors.confirmNewPassword ? (
              <p className="mt-1 text-xs text-red-600">{pwdErrors.confirmNewPassword.message}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isSubmittingPassword}
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmittingPassword ? 'Solicitando...' : 'Solicitar alteração de senha'}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-blue-600" />
          <h2 className="text-base font-semibold text-slate-900">Alterar E-mail</h2>
        </div>

        <form
          onSubmit={handleEmailSubmit(onSubmitEmail)}
          className="mt-4 max-w-lg space-y-4"
          noValidate
        >
          <ApiErrorAlert messages={emailErrors} />

          {emailSuccess ? (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{emailSuccess}</span>
            </div>
          ) : null}

          <div>
            <label htmlFor="newEmail" className="block text-sm font-medium text-slate-700">
              Novo e-mail
            </label>
            <input
              id="newEmail"
              type="email"
              autoComplete="email"
              className={INPUT_CLASS}
              {...registerEmail('newEmail', {
                required: 'Informe o novo e-mail.',
                maxLength: { value: 40, message: 'O e-mail deve ter no máximo 40 caracteres.' },
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Informe um e-mail válido.',
                },
              })}
            />
            {mailErrors.newEmail ? (
              <p className="mt-1 text-xs text-red-600">{mailErrors.newEmail.message}</p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="emailCurrentPassword"
              className="block text-sm font-medium text-slate-700"
            >
              Senha atual para confirmação
            </label>
            <input
              id="emailCurrentPassword"
              type="password"
              autoComplete="current-password"
              className={INPUT_CLASS}
              {...registerEmail('currentPassword', {
                required: 'Informe sua senha atual.',
                maxLength: { value: 40, message: 'A senha deve ter no máximo 40 caracteres.' },
              })}
            />
            {mailErrors.currentPassword ? (
              <p className="mt-1 text-xs text-red-600">{mailErrors.currentPassword.message}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isSubmittingEmail}
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmittingEmail ? 'Solicitando...' : 'Solicitar alteração de e-mail'}
          </button>
        </form>
      </section>
    </div>
  );
}
