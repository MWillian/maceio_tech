import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { AccessLevel, UserRole } from '../types/enums';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  requiredAccessLevel?: AccessLevel;
  allowAnyOf?: { roles?: UserRole[]; accessLevels?: AccessLevel[] };
}

export function ProtectedRoute({
  allowedRoles,
  requiredAccessLevel,
  allowAnyOf,
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600">
        Carregando sessão...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowAnyOf) {
    const matchesRole = allowAnyOf.roles?.includes(user.role) ?? false;
    const matchesLevel = allowAnyOf.accessLevels?.includes(user.accessLevel) ?? false;
    if (!matchesRole && !matchesLevel) {
      return <Navigate to="/acesso-negado" replace />;
    }
    return <Outlet />;
  }

  const roleAllowed = !allowedRoles || allowedRoles.includes(user.role);
  const levelAllowed = !requiredAccessLevel || user.accessLevel === requiredAccessLevel;

  if (!roleAllowed || !levelAllowed) {
    return <Navigate to="/acesso-negado" replace />;
  }

  return <Outlet />;
}
