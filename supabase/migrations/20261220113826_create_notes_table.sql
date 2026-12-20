/*
# Create notes table (single-tenant, no auth)

1. Plain-English explanation
- This migration creates a single `notes` table that stores every note in the app.
- The app has no sign-in screen, so all notes are intentionally shared across the app and every visitor can read and write them.

2. New Tables
- `notes`
  - `id` (uuid, primary key, auto-generated)
  - `title` (text, not null) — the note's title
  - `description` (text, not null, defaults to empty string) — the note's body text
  - `color` (text, not null, defaults to 'default') — which colorful card theme the note uses
  - `pinned` (boolean, not null, defaults to false) — whether the note is pinned to the top
  - `created_at` (timestamp with time zone, defaults to now) — when the note was created
  - `updated_at` (timestamp with time zone, defaults to now) — when the note was last edited

3. Modified Tables
- None.

4. Security
- Enable Row Level Security (RLS) on `notes`.
- Grant SELECT, INSERT, UPDATE, DELETE to `anon` and `authenticated` so the Data API can reach the table.
- Add four separate policies (select / insert / update / delete) for `anon, authenticated` using `USING (true)` / `WITH CHECK (true)`, because this is an intentionally shared, single-tenant app with no authentication.

5. Important notes
- No user ownership column is added because the app has no sign-in flow.
- An index on `pinned` and `updated_at` keeps the note list ordering fast.
*/

CREATE TABLE IF NOT EXISTS notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  color text NOT NULL DEFAULT 'default',
  pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS notes_pinned_updated_idx ON notes (pinned DESC, updated_at DESC);

ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON notes TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can read notes" ON notes;
CREATE POLICY "Anyone can read notes" ON notes
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can create notes" ON notes;
CREATE POLICY "Anyone can create notes" ON notes
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update notes" ON notes;
CREATE POLICY "Anyone can update notes" ON notes
FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can delete notes" ON notes;
CREATE POLICY "Anyone can delete notes" ON notes
FOR DELETE
TO anon, authenticated
USING (true);