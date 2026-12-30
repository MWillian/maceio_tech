import { MonitorCog } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { COMPANY_INFO } from '../constants/companyInfo';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <MonitorCog className="h-5 w-5" />
            </span>
            <span className="text-base font-semibold tracking-tight">
              {COMPANY_INFO.brandName}
            </span>
          </Link>

          <nav
            aria-label="Navegação pública"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
          >
            <Link to="/inicio" className="hover:text-slate-900">
              Início
            </Link>
            <Link to="/catalogo" className="hover:text-slate-900">
              Serviços
            </Link>
            <a href="/inicio#como-funciona" className="hover:text-slate-900">
              Como Funciona
            </a>
            <Link to="/contato" className="hover:text-slate-900">
              Contato
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm"
            >
              Entrar
            </Link>
            <Link
              to="/cadastro"
              className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 sm:text-sm"
            >
              Criar Conta
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm text-slate-600 sm:px-6 md:grid-cols-3">
          <div>
            <p className="font-semibold text-slate-900">{COMPANY_INFO.brandName}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {COMPANY_INFO.tagline}. {COMPANY_INFO.serviceArea}.
            </p>
          </div>

          <div>
            <p className="font-semibold text-slate-900">Formação e Responsável Técnico</p>
            <p className="mt-1 text-xs font-medium text-slate-700">{COMPANY_INFO.responsibleName}</p>
            <ul className="mt-1 space-y-0.5 text-xs leading-relaxed text-slate-500">
              {COMPANY_INFO.responsibleEducation.map((edu) => (
                <li key={edu}>{edu}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-semibold text-slate-900">Atendimento</p>
            <p className="mt-1 text-xs text-slate-600">{COMPANY_INFO.businessHours}</p>
            <p className="mt-1 text-xs text-slate-600">
              {COMPANY_INFO.phone} • {COMPANY_INFO.supportEmail}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
