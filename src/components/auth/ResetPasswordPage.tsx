import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { validatePassword, validateConfirm } from '@/lib/validation';
import { AuthBanner, AuthLayout, FieldError, PasswordInput } from './AuthLayout';

export function ResetPasswordPage() {
  const { updatePassword, exitRecoveryMode, signOut } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ password: string | null; confirm: string | null }>({
    password: null,
    confirm: null,
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const passwordError = validatePassword(password);
    const confirmError = validateConfirm(password, confirm);
    setFieldErrors({ password: passwordError, confirm: confirmError });
    setFormError(null);
    if (passwordError || confirmError) return;

    setSubmitting(true);
    const { error } = await updatePassword(password);
    setSubmitting(false);
    if (error) setFormError(error);
    else setDone(true);
  };

  return (
    <AuthLayout
      title={done ? 'Password updated' : 'Choose a new password'}
      subtitle={done ? 'Use your new password next time you sign in.' : 'Enter and confirm your new password.'}
      footer={
        <button
          type="button"
          onClick={async () => {
            if (done) exitRecoveryMode();
            await signOut();
          }}
          className="flex items-center gap-1.5 font-semibold text-amber-600 hover:underline dark:text-amber-400"
        >
          {done ? 'Continue to sign in' : 'Back to sign in'}
        </button>
      }
    >
      {formError && <AuthBanner tone="error" message={formError} />}
      {done ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </span>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Your password has been changed. Sign in with the new password to reach your notes.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reset-password" className="text-sm font-semibold">
              New password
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
            <label htmlFor="reset-confirm" className="text-sm font-semibold">
              Confirm new password
            </label>
            <PasswordInput
              value={confirm}
              onChange={setConfirm}
              placeholder="Repeat your new password"
              autoComplete="new-password"
              hasError={!!fieldErrors.confirm}
            />
            <FieldError message={fieldErrors.confirm} />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex items-center justify-center rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-700 active:scale-[0.98] disabled:opacity-60 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
          >
            {submitting ? 'Updating…' : 'Update password'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
