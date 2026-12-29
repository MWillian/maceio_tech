import { ArrowLeft, Loader2, Mail, MapPin, Phone, ShieldCheck, UserCheck, UserX } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { extractErrorMessages } from '../../services/authService';
import { userService, type UserProfile } from '../../services/userService';

export function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [actionErrors, setActionErrors] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);

  const loadUser = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setLoadErrors([]);

    try {
      const data = await userService.getUserById(id);
      setUser(data);
    } catch (error) {
      setLoadErrors(extractErrorMessages(error));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadUser();
  }, [loadUser]);

  const handleActivate = async () => {
    if (!id || !user) return;
    setIsProcessing(true);
    setActionErrors([]);
    setFeedback(null);
    try {
      await userService.activateUser(id);
      setFeedback(`Usuário "${user.name}" ativado com sucesso.`);
      await loadUser();
    } catch (error) {
      setActionErrors(extractErrorMessages(error));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!id || !user) return;
    setIsProcessing(true);
    setActionErrors([]);
    setFeedback(null);
    try {
      await userService.deactivateUser(id);
      setConfirmDeactivate(false);
      setFeedback(`Usuário "${user.name}" desativado com sucesso.`);
      await loadUser();
    } catch (error) {
      setActionErrors(extractErrorMessages(error));
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
        Carregando dados do usuário...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-4">
        <Link
          to="/admin/usuarios"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Gerenciamento de Usuários
        </Link>
        <ApiErrorAlert messages={loadErrors} />
      </div>
    );
  }

  const isUserActive = user.isActive ?? true;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/admin/usuarios"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para Usuários
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900">{user.name}</h1>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                isUserActive
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-zinc-200 bg-zinc-100 text-zinc-600'
              }`}
            >
              {isUserActive ? 'Ativo' : 'Inativo'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">ID: {user.id}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isProcessing || isUserActive}
            onClick={() => void handleActivate()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
          >
            <UserCheck className="h-4 w-4" />
            Ativar
          </button>

          <button
            type="button"
            disabled={isProcessing || !isUserActive}
            onClick={() => setConfirmDeactivate(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3.5 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
          >
            <UserX className="h-4 w-4" />
            Desativar
          </button>
        </div>
      </div>

      <ApiErrorAlert messages={actionErrors} />

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {feedback}
        </div>
      )}

      {confirmDeactivate && (
        <div
          role="dialog"
          aria-modal="true"
          className="rounded-xl border border-slate-300 bg-white p-5 shadow-md"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Confirmar desativação de &quot;{user.name}&quot;
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            O usuário perderá acesso ao sistema até ser reativado.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => setConfirmDeactivate(false)}
              className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => void handleConfirmDeactivate()}
              className="rounded-lg bg-red-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              {isProcessing ? 'Desativando...' : 'Confirmar desativação'}
            </button>
          </div>
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Dados Cadastrais</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <Mail className="mt-0.5 h-4 w-4 text-slate-400" />
            <div>
              <dt className="text-xs font-medium text-slate-500 uppercase">E-mail</dt>
              <dd className="mt-0.5 text-sm text-slate-900">{user.email}</dd>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Phone className="mt-0.5 h-4 w-4 text-slate-400" />
            <div>
              <dt className="text-xs font-medium text-slate-500 uppercase">Telefone</dt>
              <dd className="mt-0.5 text-sm text-slate-900">
                {user.phoneNumber ?? 'Não informado'}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 text-slate-400" />
            <div>
              <dt className="text-xs font-medium text-slate-500 uppercase">CPF</dt>
              <dd className="mt-0.5 text-sm text-slate-900">{user.cpf ?? 'Não informado'}</dd>
            </div>
          </div>

          <div className="flex items-start gap-2.5 sm:col-span-2">
            <MapPin className="mt-0.5 h-4 w-4 text-slate-400" />
            <div>
              <dt className="text-xs font-medium text-slate-500 uppercase">Endereço</dt>
              <dd className="mt-0.5 text-sm text-slate-900">
                {user.address
                  ? `${user.address.logradouro}, ${user.address.numero} - ${user.address.bairro}, ${user.address.cidade}/${user.address.estado} — CEP ${user.address.cep}`
                  : 'Endereço não cadastrado'}
              </dd>
            </div>
          </div>
        </dl>
      </section>
    </div>
  );
}
