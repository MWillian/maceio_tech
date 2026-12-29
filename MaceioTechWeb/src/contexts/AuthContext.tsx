import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { apiRequest, configureApiAuth } from '../services/apiClient';
import type { AuthUser } from '../types/api';
import type { AccessLevel, UserRole } from '../types/enums';

interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function parseJwtUser(token: string): AuthUser | null {
  try {
    const payloadPart = token.split('.')[1];
    if (!payloadPart) return null;
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join(''),
    );
    const claims = JSON.parse(json) as Record<string, string>;

    const id =
      claims.sub ??
      claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ??
      '';
    const name =
      claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ?? claims.name ?? '';
    const role = (claims['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ??
      claims.role ??
      'Cliente') as UserRole;
    const accessLevel = (claims.access_level ?? 'Comum') as AccessLevel;

    if (!id) return null;
    return { id, name, role, accessLevel };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const tokenRef = useRef<string | null>(null);

  const applyToken = useCallback((token: string | null) => {
    tokenRef.current = token;
    setAccessToken(token);
    setUser(token ? parseJwtUser(token) : null);
  }, []);

  const refreshSession = useCallback(async (): Promise<string | null> => {
    try {
      const data = await apiRequest<{ token: string }>('/api/auth/refresh', {
        method: 'POST',
        skipAuthRefresh: true,
      });
      applyToken(data.token);
      return data.token;
    } catch {
      applyToken(null);
      return null;
    }
  }, [applyToken]);

  useEffect(() => {
    configureApiAuth(() => tokenRef.current, refreshSession);
    void refreshSession().finally(() => setIsLoading(false));
  }, [refreshSession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const data = await apiRequest<{ name: string; token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
        skipAuthRefresh: true,
      });
      applyToken(data.token);
    },
    [applyToken],
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest<void>('/api/auth/logout', {
        method: 'POST',
        skipAuthRefresh: true,
      });
    } finally {
      applyToken(null);
    }
  }, [applyToken]);

  return (
    <AuthContext.Provider value={{ user, accessToken, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }
  return ctx;
}
