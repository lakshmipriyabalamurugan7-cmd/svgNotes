import { useState, type FormEvent } from 'react';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { validateEmail } from '@/lib/validation';
import { AuthBanner, AuthLayout, FieldError } from './AuthLayout';

export function ForgotPasswordPage({ onNavigate }: { onNavigate: (page: 'login') => void }) {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const emailError = validateEmail(email);
    setFieldError(emailError);
    setFormError(null);
    if (emailError) return;

    setSubmitting(true);
    const { error } = await resetPassword(email);
    setSubmitting(false);
    if (error) setFormError(error);
    else setSent(true);
  };

  return (
    <AuthLayout
      title={sent ? 'Check your inbox' : 'Reset your password'}
      subtitle={
        sent
          ? 'If an account exists for that address, a reset link is on its way.'
          : 'Enter your email and we will send you a reset link.'
      }
      footer={
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="flex items-center gap-1.5 font-semibold text-amber-600 hover:underline dark:text-amber-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </button>
      }
    >
      {formError && <AuthBanner tone="error" message={formError} />}
      {sent ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <MailCheck className="h-6 w-6" />
          </span>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Open the email and follow the link to choose a new password. The link takes you back to
            the app to finish.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="forgot-email" className="text-sm font-semibold">
              Email
            </label>
            <input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className={`w-full rounded-xl border bg-zinc-50 px-4 py-3 text-zinc-900 placeholder-zinc-400 outline-none transition-colors dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500 ${
                fieldError
                  ? 'border-rose-400 focus:ring-2 focus:ring-rose-400/30'
                  : 'border-zinc-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 dark:border-zinc-700 dark:focus:border-amber-500'
              }`}
            />
            <FieldError message={fieldError} />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-700 active:scale-[0.98] disabled:opacity-60 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
          >
            {submitting ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
