import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuthError, Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

export type AuthResult = { error: string | null };

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  recoveryMode: boolean;
  exitRecoveryMode: () => void;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (name: string, email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const GENERIC_ERROR = 'Something went wrong. Please try again.';

function friendlyAuthError(error: AuthError): string {
  const message = error.message ?? '';
  if (error.code === 'weak_password' || message.includes('weak'))
    return 'That password appears on a list of commonly-used or leaked passwords. Please choose a different, stronger password.';
  if (error.code === 'invalid_credentials' || message.includes('Invalid login credentials'))
    return 'Incorrect email or password.';
  if (message.includes('already registered') || error.code === 'user_already_exists')
    return 'An account with this email already exists. Try signing in instead.';
  if (error.code === 'over_email_send_rate_limit' || message.includes('rate limit'))
    return 'Too many attempts. Please wait a moment and try again.';
  if (error.code === 'validation_failed')
    return 'Please check the information you entered and try again.';
  if (message.includes('Failed to fetch') || message.includes('NetworkError'))
    return 'Cannot reach the server. Check your connection and try again.';
  return GENERIC_ERROR;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [recoveryMode, setRecoveryMode] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        // Verify the token with the server rather than trusting storage alone.
        const { data: userData } = await supabase.auth.getUser();
        if (!cancelled) setSession(userData.user ? data.session : null);
      } else if (!cancelled) {
        setSession(null);
      }
      if (!cancelled) setLoading(false);
    }

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        return;
      }
      if (event === 'SIGNED_OUT') {
        setSession(null);
        return;
      }
      setSession(nextSession);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { error: friendlyAuthError(error) };
    return { error: null };
  }, []);

  const signUp = useCallback(
    async (name: string, email: string, password: string): Promise<AuthResult> => {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { name: name.trim() } },
      });
      if (error) return { error: friendlyAuthError(error) };
      if (!data.session && !data.user)
        return { error: 'Check your email to confirm your account, then sign in.' };
      return { error: null };
    },
    []
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
  }, []);

  const resetPassword = useCallback(async (email: string): Promise<AuthResult> => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    if (error) return { error: friendlyAuthError(error) };
    return { error: null };
  }, []);

  const updatePassword = useCallback(async (password: string): Promise<AuthResult> => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { error: friendlyAuthError(error) };
    return { error: null };
  }, []);

  const exitRecoveryMode = useCallback(() => setRecoveryMode(false), []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      recoveryMode,
      exitRecoveryMode,
      signIn,
      signUp,
      signOut,
      resetPassword,
      updatePassword,
    }),
    [
      session,
      loading,
      recoveryMode,
      exitRecoveryMode,
      signIn,
      signUp,
      signOut,
      resetPassword,
      updatePassword,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export function getDisplayName(user: User | null): string {
  if (!user) return '';
  const name = user.user_metadata?.name;
  if (typeof name === 'string' && name.trim()) return name.trim();
  if (user.email) return user.email.split('@')[0];
  return 'Account';
}
