/*
# Add private per-user notes ownership

1. Plain-English explanation
- The app is adding login/sign-up. Every note must now belong to exactly one user, and each user may only see and change their own notes.
- A `user_id` column is added to the existing `notes` table pointing at the signed-in account that created the note. New notes automatically record their owner.

2. Modified Tables
- `notes`
  - New column: `user_id` (uuid, references the built-in Supabase accounts table, clears nothing if an account is ever removed).
  - New index on `user_id` so per-user note lookups stay fast.
  - Existing notes created before this change keep their data untouched; they simply have no owner, so they are no longer served to the app (nothing is deleted).

3. Security changes
- Row Level Security stays enabled, but the four permissive "anyone can ..." policies are replaced with owner-only policies scoped `TO authenticated`:
  - SELECT / UPDATE / DELETE: only rows whose `user_id` matches the signed-in user.
  - INSERT: only rows whose owner is the signed-in user (the column defaults to the signed-in user automatically, so the app never has to send it).
- The `anon` role loses all grants on the table, because unauthenticated visitors can no longer read or write notes.
- The `authenticated` role keeps SELECT, INSERT, UPDATE, DELETE grants, which RLS then narrows to each user's own rows.

4. Important notes
- No data is dropped, deleted, or converted; the change is additive and safe to re-run.
- `auth.uid()` is used in policies and defaults, never `current_user`.
*/

ALTER TABLE notes
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid();

CREATE INDEX IF NOT EXISTS notes_user_idx ON notes (user_id, pinned DESC, updated_at DESC);

DROP POLICY IF EXISTS "Anyone can read notes" ON notes;
DROP POLICY IF EXISTS "Anyone can create notes" ON notes;
DROP POLICY IF EXISTS "Anyone can update notes" ON notes;
DROP POLICY IF EXISTS "Anyone can delete notes" ON notes;

DROP POLICY IF EXISTS "Users can read own notes" ON notes;
CREATE POLICY "Users can read own notes" ON notes
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own notes" ON notes;
CREATE POLICY "Users can create own notes" ON notes
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own notes" ON notes;
CREATE POLICY "Users can update own notes" ON notes
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own notes" ON notes;
CREATE POLICY "Users can delete own notes" ON notes
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

REVOKE ALL ON notes FROM anon;