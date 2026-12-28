import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

export function ForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-700">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <p className="mt-4 text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Erro 403
        </p>
        <h1 className="mt-1 text-xl font-semibold text-slate-900">Acesso Negado</h1>
        <p className="mt-2 text-sm text-slate-600">
          Você não possui permissão para acessar esta página com o seu perfil atual.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para o início
        </Link>
      </div>
    </div>
  );
}
