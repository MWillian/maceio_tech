import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ApiErrorAlert } from './ApiErrorAlert';
import { AuthLayout } from './AuthLayout';
import { extractErrorMessages } from '../services/authService';

interface TokenConfirmationViewProps {
  title: string;
  loadingText: string;
  successMessage: string;
  missingTokenMessage: string;
  onConfirm: (token: string) => Promise<void>;
  primaryAction: { to: string; label: string };
  errorAction?: { to: string; label: string };
}

export function TokenConfirmationView({
  title,
  loadingText,
  successMessage,
  missingTokenMessage,
  onConfirm,
  primaryAction,
  errorAction,
}: TokenConfirmationViewProps) {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    token ? 'loading' : 'error',
  );
  const [errorMessages, setErrorMessages] = useState<string[]>(
    token ? [] : [missingTokenMessage],
  );
  const executedTokenRef = useRef<string | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!token || executedTokenRef.current === token) {
      return;
    }
    executedTokenRef.current = token;

    void onConfirm(token)
      .then(() => {
        if (isMountedRef.current) {
          setStatus('success');
        }
      })
      .catch((error: unknown) => {
        if (isMountedRef.current) {
          setErrorMessages(extractErrorMessages(error));
          setStatus('error');
        }
      });
  }, [onConfirm, token]);

  return (
    <AuthLayout title={title}>
      {status === 'loading' ? (
        <div className="flex flex-col items-center gap-3 py-4 text-center text-sm text-slate-600">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <p>{loadingText}</p>
        </div>
      ) : null}

      {status === 'success' ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-sm text-slate-700">{successMessage}</p>
          <Link
            to={primaryAction.to}
            className="inline-block w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            {primaryAction.label}
          </Link>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <ApiErrorAlert messages={errorMessages} />
          <div className="flex flex-col gap-2 text-center">
            {errorAction ? (
              <Link
                to={errorAction.to}
                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                {errorAction.label}
              </Link>
            ) : null}
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:underline">
              Voltar ao Login
            </Link>
          </div>
        </div>
      ) : null}
    </AuthLayout>
  );
}
