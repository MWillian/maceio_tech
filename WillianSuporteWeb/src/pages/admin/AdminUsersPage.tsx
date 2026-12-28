import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  RotateCcw,
  Search,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { extractErrorMessages } from '../../services/authService';
import { userService, type UserListFilters, type UserProfile } from '../../services/userService';

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none';

const PAGE_SIZE = 10;

export function AdminUsersPage() {
  const [items, setItems] = useState<UserProfile[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [confirmDeactivateUser, setConfirmDeactivateUser] = useState<UserProfile | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isActive, setIsActive] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setErrors([]);

    const filters: UserListFilters = {
      page,
      pageSize: PAGE_SIZE,
      sortBy,
      sortDirection,
    };

    if (name.trim()) filters.name = name.trim();
    if (email.trim()) filters.email = email.trim();
    if (isActive !== '') filters.isActive = isActive === 'true';

    try {
      const result = await userService.getUsers(filters);
      setItems(result.items);
      setTotalCount(result.totalCount);
    } catch (error) {
      setErrors(extractErrorMessages(error));
    } finally {
      setIsLoading(false);
    }
  }, [page, name, email, isActive, sortBy, sortDirection]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleActivate = async (user: UserProfile) => {
    setProcessingId(user.id);
    setErrors([]);
    setFeedback(null);
    try {
      await userService.activateUser(user.id);
      setFeedback(`Usuário "${user.name}" ativado com sucesso.`);
      await loadUsers();
    } catch (error) {
      setErrors(extractErrorMessages(error));
    } finally {
      setProcessingId(null);
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!confirmDeactivateUser) return;
    setProcessingId(confirmDeactivateUser.id);
    setErrors([]);
    setFeedback(null);
    try {
      await userService.deactivateUser(confirmDeactivateUser.id);
      setFeedback(`Usuário "${confirmDeactivateUser.name}" desativado com sucesso.`);
      setConfirmDeactivateUser(null);
      await loadUsers();
    } catch (error) {
      setErrors(extractErrorMessages(error));
    } finally {
      setProcessingId(null);
    }
  };

  const handleResetFilters = () => {
    setName('');
    setEmail('');
    setIsActive('');
    setSortBy('name');
    setSortDirection('asc');
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Gerenciamento de Usuários</h1>
        <p className="mt-1 text-sm text-slate-600">
          Consulte cadastros de usuários e gerencie o status de ativação das contas.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="user-filter-name" className="block text-xs font-medium text-slate-600">
              Nome
            </label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-slate-400" />
              <input
                id="user-filter-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setPage(1);
                }}
                placeholder="Ex: Maria"
                className={`${INPUT_CLASS} pl-8`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="user-filter-email" className="block text-xs font-medium text-slate-600">
              E-mail
            </label>
            <input
              id="user-filter-email"
              type="text"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setPage(1);
              }}
              placeholder="usuario@exemplo.com"
              className={`${INPUT_CLASS} mt-1`}
            />
          </div>

          <div>
            <label htmlFor="user-filter-status" className="block text-xs font-medium text-slate-600">
              Status
            </label>
            <select
              id="user-filter-status"
              value={isActive}
              onChange={(e) => {
                setIsActive(e.target.value);
                setPage(1);
              }}
              className={`${INPUT_CLASS} mt-1`}
            >
              <option value="">Todos</option>
              <option value="true">Ativos</option>
              <option value="false">Inativos</option>
            </select>
          </div>

          <div>
            <label htmlFor="user-filter-sort" className="block text-xs font-medium text-slate-600">
              Ordenar por
            </label>
            <select
              id="user-filter-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className={`${INPUT_CLASS} mt-1`}
            >
              <option value="name">Nome</option>
              <option value="email">E-mail</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="user-filter-direction"
              className="block text-xs font-medium text-slate-600"
            >
              Direção
            </label>
            <div className="mt-1 flex gap-2">
              <select
                id="user-filter-direction"
                value={sortDirection}
                onChange={(e) => {
                  setSortDirection(e.target.value as 'asc' | 'desc');
                  setPage(1);
                }}
                className={INPUT_CLASS}
              >
                <option value="asc">Crescente</option>
                <option value="desc">Decrescente</option>
              </select>

              <button
                type="button"
                onClick={handleResetFilters}
                title="Limpar filtros"
                aria-label="Limpar filtros"
                className="inline-flex shrink-0 items-center justify-center rounded-lg border border-slate-300 px-2.5 text-slate-600 hover:bg-slate-100"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <ApiErrorAlert messages={errors} />

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {feedback}
        </div>
      )}

      {confirmDeactivateUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="rounded-xl border border-slate-300 bg-white p-5 shadow-md"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Confirmar desativação de &quot;{confirmDeactivateUser.name}&quot;
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            O usuário perderá acesso ao sistema até que seja reativado por um administrador.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              disabled={processingId === confirmDeactivateUser.id}
              onClick={() => setConfirmDeactivateUser(null)}
              className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={processingId === confirmDeactivateUser.id}
              onClick={() => void handleConfirmDeactivate()}
              className="rounded-lg bg-red-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              {processingId === confirmDeactivateUser.id
                ? 'Desativando...'
                : 'Confirmar desativação'}
            </button>
          </div>
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
            Carregando usuários...
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <Users className="h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-800">Nenhum usuário encontrado</p>
            <p className="mt-1 text-sm text-slate-500">
              Ajuste os filtros aplicados para visualizar os registros.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium tracking-wide text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-3">Nome</th>
                    <th className="px-4 py-3">E-mail</th>
                    <th className="px-4 py-3">Telefone</th>
                    <th className="px-4 py-3">CPF</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {items.map((user) => {
                    const isBusy = processingId === user.id;
                    const isUserActive = user.isActive ?? true;
                    return (
                      <tr key={user.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-900">{user.name}</td>
                        <td className="px-4 py-3 text-slate-700">{user.email}</td>
                        <td className="px-4 py-3 text-slate-600">
                          {user.phoneNumber ?? 'Não informado'}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {user.cpf ?? 'Não informado'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                              isUserActive
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-zinc-200 bg-zinc-100 text-zinc-600'
                            }`}
                          >
                            {isUserActive ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              to={`/admin/usuarios/${user.id}`}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Detalhes
                            </Link>

                            <button
                              type="button"
                              disabled={isBusy || isUserActive}
                              onClick={() => void handleActivate(user)}
                              className="inline-flex items-center gap-1 rounded-md border border-emerald-200 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                            >
                              <UserCheck className="h-3.5 w-3.5" />
                              Ativar
                            </button>

                            <button
                              type="button"
                              disabled={isBusy || !isUserActive}
                              onClick={() => setConfirmDeactivateUser(user)}
                              className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                            >
                              <UserX className="h-3.5 w-3.5" />
                              Desativar
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <span>
                Página {page} de {totalPages} ({totalCount} usuários)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                  Próxima
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
