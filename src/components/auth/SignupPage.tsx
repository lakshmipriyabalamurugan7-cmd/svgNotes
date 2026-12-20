import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  validateConfirm,
  validateEmail,
  validateName,
  validatePassword,
} from '@/lib/validation';
import { AuthBanner, AuthLayout, FieldError, PasswordInput } from './AuthLayout';

interface FieldErrors {
  name: string | null;
  email: string | null;
  password: string | null;
  confirm: string | null;
}

export function SignupPage({ onNavigate }: { onNavigate: (page: 'login') => void }) {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({
    name: null,
    email: null,
    password: null,
    confirm: null,
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors: FieldErrors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password),
      confirm: validateConfirm(password, confirm),
    };
    setFieldErrors(errors);
    setFormError(null);
    if (Object.values(errors).some(Boolean)) return;

    setSubmitting(true);
    const { error } = await signUp(name, email, password);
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
      title="Create your account"
      subtitle="Your notes stay private to your account."
      footer={
        <span className="text-zinc-500 dark:text-zinc-400">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-amber-600 hover:underline dark:text-amber-400"
          >
            Sign in
          </button>
        </span>
      }
    >
      {formError && <AuthBanner tone="error" message={formError} />}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="signup-name" className="text-sm font-semibold">
            Name
          </label>
          <input
            id="signup-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
            maxLength={60}
            className={inputClasses(!!fieldErrors.name)}
          />
          <FieldError message={fieldErrors.name} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="signup-email" className="text-sm font-semibold">
            Email
          </label>
          <input
            id="signup-email"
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
          <label htmlFor="signup-password" className="text-sm font-semibold">
            Password
          </label>
          <PasswordInput
            value={password}
            onChange={setPassword}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            hasError={!!fieldErrors.password}
          />
          <FieldError message={fieldErrors.password} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="signup-confirm" className="text-sm font-semibold">
            Confirm password
          </label>
          <PasswordInput
            value={confirm}
            onChange={setConfirm}
            placeholder="Repeat your password"
            autoComplete="new-password"
            hasError={!!fieldErrors.confirm}
          />
          <FieldError message={fieldErrors.confirm} />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-700 active:scale-[0.98] disabled:opacity-60 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
        >
          {submitting ? 'Creating account…' : 'Create account'}
          {!submitting && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>
    </AuthLayout>
  );
}
