import { useState } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { LoginPage } from '@/components/auth/LoginPage';
import { SignupPage } from '@/components/auth/SignupPage';
import { ForgotPasswordPage } from '@/components/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/components/auth/ResetPasswordPage';
import NotesHome from '@/pages/NotesHome';

type AuthPage = 'login' | 'signup' | 'forgot';

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-100 dark:bg-zinc-950">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-200 border-t-amber-400 dark:border-zinc-800" />
    </div>
  );
}

function AuthGate() {
  const { session, loading, recoveryMode } = useAuth();
  const [page, setPage] = useState<AuthPage>('login');

  if (loading) return <FullScreenLoader />;

  if (recoveryMode) return <ResetPasswordPage />;
  if (!session)
    return (
      <>
        {page === 'login' && <LoginPage onNavigate={setPage} />}
        {page === 'signup' && <SignupPage onNavigate={setPage} />}
        {page === 'forgot' && <ForgotPasswordPage onNavigate={setPage} />}
      </>
    );

  return <NotesHome />;
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}
