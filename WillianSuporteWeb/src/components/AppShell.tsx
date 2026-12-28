import { LogOut, Wrench } from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AccessLevels, UserRoles } from '../types/enums';

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Dashboard', show: true },
    { to: '/solicitacoes', label: 'Minhas Solicitações', show: user?.role === UserRoles.Cliente },
    { to: '/tecnico/fila', label: 'Fila de OS', show: user?.role === UserRoles.Tecnico },
    { to: '/tecnico/atendimentos', label: 'Atendimentos', show: user?.role === UserRoles.Tecnico },
    { to: '/servicos', label: 'Serviços', show: true },
    { to: '/admin/usuarios', label: 'Usuários', show: user?.accessLevel === AccessLevels.Admin },
    { to: '/perfil', label: 'Meu Perfil', show: true },
  ].filter((item) => item.show);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-semibold text-slate-900">
            <Wrench className="h-5 w-5 text-blue-600" />
            <span>WillianSuporte</span>
          </Link>

          <nav className="hidden items-center gap-4 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-md px-2.5 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">{user?.name}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
