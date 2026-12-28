import { ArrowLeft, FileQuestion } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-700">
          <FileQuestion className="h-6 w-6" />
        </div>
        <p className="mt-4 text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Erro 404
        </p>
        <h1 className="mt-1 text-xl font-semibold text-slate-900">Página Não Encontrada</h1>
        <p className="mt-2 text-sm text-slate-600">
          O endereço informado não existe ou foi movido.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Ir para o início
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Ir para o login
          </Link>
        </div>
      </div>
    </div>
  );
}
