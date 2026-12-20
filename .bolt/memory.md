# Project memory

## Product intent & audience

- Notes app: create, edit, delete notes (title required + description), search, pin, colorful cards, auto-save, dates; dark/light mode.
- Multi-user: full auth (login, signup with name/email/password, forgot/reset password) via the existing Bolt Cloud backend. Each user has private notes; unauthenticated users are redirected to login.
- Header shows profile icon with user's name; menu opens with name/email and logout button.
- Pre-auth legacy notes have no owner and are invisible to all users; offered to reassign to an account on request.

## Brand personality & voice

- Clean, professional, warm-friendly tone ("2h ago" relative dates, "Welcome back, [name]" greeting, friendly empty states and auth error messages).

## Visual design & UX direction

- Warm amber accent throughout; floating plus button (FAB) bottom corner with springy press effect.
- Six note color themes: paper, amber, mint, sky, rose, lilac — matching light/dark styling.
- Dark/light mode toggle (moon/sun), respects device preference, persisted; preserved through auth gate.
- Auth pages: split-screen login with brand panel on desktop; modern, mobile responsive forms; password visibility (eye) toggle on all password fields; inline red validation messages under fields.
- Editor: title + description; bottom sheet on mobile, centered modal on desktop; delete in editor and via card hover controls.
- Pin toggle on cards and editor; pinned notes grouped in "Pinned" section.
- Search in header, filters as you type, clear button, empty state.
- Header save status: "Saving" / "Saved" / "Offline".
- Card grid: 1 col mobile, 2 tablet, 3 desktop; relative dates (exact date on hover; full date in editor).
- Skeleton loading placeholders; auth session check shows a loading screen.

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind CSS, lucide-react icons, `@/` path alias (per `.bolt/prompt`); no extra UI packages.
- Supabase persistence; `notes` table migrated to be owner-scoped with row-level security so users can only read/create/edit/delete their own notes; unauthenticated access fully blocked. Verified via security checks.
- Auth includes an app-level gate in `App` redirecting unauthenticated users to login.
- Auto-save with status feedback; typecheck + production build passing.

## Open questions & assumptions

- Whether to reassign legacy ownerless notes to a specific account — pending user decision.
- Password reset flow relies on email delivery; deliverability not yet confirmed with user.