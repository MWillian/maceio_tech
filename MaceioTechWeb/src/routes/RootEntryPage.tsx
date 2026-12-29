import { Loader2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { PublicLayout } from '../components/PublicLayout';
import { useAuth } from '../contexts/AuthContext';
import { DashboardPage } from '../pages/DashboardPage';
import { PublicHomePage } from '../pages/public/PublicHomePage';

export function RootEntryPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-600" />
        <span className="text-sm">Carregando...</span>
      </div>
    );
  }

  if (user) {
    return <AppShell />;
  }

  return <PublicLayout />;
}

export function RootEntryContent() {
  const { user } = useAuth();
  return user ? <DashboardPage /> : <PublicHomePage />;
}
