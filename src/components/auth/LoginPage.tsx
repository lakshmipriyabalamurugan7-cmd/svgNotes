import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { validateEmail, validatePassword } from '@/lib/validation';
import { AuthBanner, AuthLayout, FieldError, PasswordInput } from './AuthLayout';

export function LoginPage({ onNavigate }: { onNavigate: (page: 'signup' | 'forgot') => void }) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email: string | null; password: string | null }>({
    email: null,
    password: null,
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password) && password ? validatePassword(password) : password ? null : 'Please enter a password.';
    setFieldErrors({ email: emailError, password: passwordError });
    setFormError(null);
    if (emailError || passwordError) return;

    setSubmitting(true);
    const { error } = await signIn(email, password);
    setSubmitting(false);
    if (error) setFormError(error);
  };

  const inputClasses = (hasError: boolean) =>
    `w-full rounded-xl border bg-zinc-50 px-4 py-3 text-zinc-900 placeholder-zinc-400 outline-none transition-colors dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500 ${
      hasError
        ? 'border-rose-400 focus:ring-2 focus:ring-rose-400/30'
        : 'border-zinc-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 dark:border-zinc-700 dark:focus:border-amber-500'
    }`;

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to reach your notes."
      footer={
        <span className="text-zinc-500 dark:text-zinc-400">
          New here?{' '}
          <button
            type="button"
            onClick={() => onNavigate('signup')}
            className="font-semibold text-amber-600 hover:underline dark:text-amber-400"
          >
            Create an account
          </button>
        </span>
      }
    >
      {formError && <AuthBanner tone="error" message={formError} />}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-email" className="text-sm font-semibold">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            className={inputClasses(!!fieldErrors.email)}
          />
          <FieldError message={fieldErrors.email} />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="text-sm font-semibold">
              Password
            </label>
            <button
              type="button"
              onClick={() => onNavigate('forgot')}
              className="text-xs font-semibold text-amber-600 hover:underline dark:text-amber-400"
            >
              Forgot password?
            </button>
          </div>
          <PasswordInput
            value={password}
            onChange={setPassword}
            placeholder="Your password"
            autoComplete="current-password"
            hasError={!!fieldErrors.password}
          />
          <FieldError message={fieldErrors.password} />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-700 active:scale-[0.98] disabled:opacity-60 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
          {!submitting && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>
    </AuthLayout>
  );
}
