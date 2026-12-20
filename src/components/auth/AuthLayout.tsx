import { Eye, EyeOff, StickyNote } from 'lucide-react';
import { useState } from 'react';

export function PasswordInput({
  value,
  onChange,
  placeholder,
  autoComplete,
  hasError,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete: string;
  hasError?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`w-full rounded-xl border bg-zinc-50 px-4 py-3 pr-12 text-zinc-900 placeholder-zinc-400 outline-none transition-colors dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500 ${
          hasError
            ? 'border-rose-400 focus:ring-2 focus:ring-rose-400/30'
            : 'border-zinc-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 dark:border-zinc-700 dark:focus:border-amber-500'
        }`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 transition-colors hover:text-zinc-600 dark:hover:text-zinc-300"
      >
        {visible ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
      </button>
    </div>
  );
}

export function FieldError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="text-xs font-medium text-rose-500" role="alert">
      {message}
    </p>
  );
}

export function AuthBanner({ tone, message }: { tone: 'error' | 'success'; message: string }) {
  return (
    <div
      role="alert"
      className={`rounded-xl px-4 py-3 text-sm font-medium ${
        tone === 'error'
          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
      }`}
    >
      {message}
    </div>
  );
}

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-zinc-100 dark:bg-zinc-950">
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-zinc-950 p-10 text-white lg:flex">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="relative flex items-center gap-2 font-display text-xl font-extrabold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-zinc-950">
            <StickyNote className="h-5 w-5" />
          </span>
          Notes
        </div>
        <div className="relative max-w-md">
          <h2 className="font-display text-4xl font-extrabold leading-tight">
            Your ideas, safely in one place.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-400">
            Capture notes, pin what matters, and find anything instantly. Private to your account,
            saved automatically, and available wherever you sign in.
          </p>
          <div className="mt-8 flex gap-3">
            {['bg-amber-400', 'bg-emerald-400', 'bg-sky-400', 'bg-rose-400'].map((c, i) => (
              <span
                key={c}
                className={`h-8 w-8 ${c} rounded-lg shadow-lg`}
                style={{ transform: `rotate(${(i - 1.5) * 6}deg)` }}
              />
            ))}
          </div>
        </div>
        <p className="relative text-xs text-zinc-500">© {new Date().getFullYear()} Notes</p>
      </div>

      <div className="flex w-full flex-col items-center justify-center px-4 py-10 sm:px-8 lg:w-1/2">
        <div className="mb-8 flex items-center gap-2 font-display text-xl font-extrabold lg:hidden">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-zinc-950">
            <StickyNote className="h-5 w-5" />
          </span>
          Notes
        </div>
        <div className="w-full max-w-md animate-fade-up">
          <h1 className="font-display text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
          <div className="mt-7 flex flex-col gap-4">{children}</div>
          {footer && <div className="mt-6 text-sm">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
