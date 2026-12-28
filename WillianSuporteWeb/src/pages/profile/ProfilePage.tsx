import { AlertTriangle, Loader2, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { extractErrorMessages } from '../../services/authService';
import { userService, type UserProfile } from '../../services/userService';

export function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    void userService
      .getMe()
      .then((data) => {
        if (!cancelled) {
          setProfile(data);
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
  }, []);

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
    </div>
  );
}
