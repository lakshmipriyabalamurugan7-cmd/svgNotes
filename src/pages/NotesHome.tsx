import { useMemo, useState } from 'react';
import { Cloud, CloudOff, Loader2, Moon, Plus, Search, StickyNote, Sun, X } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useNotes } from '@/hooks/useNotes';
import { useAuth, getDisplayName } from '@/context/AuthContext';
import type { Note, NoteDraft } from '@/types';
import { NoteCard } from '@/components/NoteCard';
import { NoteEditor } from '@/components/NoteEditor';
import { ProfileMenu } from '@/components/ProfileMenu';

function SyncBadge({ state }: { state: 'idle' | 'saving' | 'saved' | 'error' }) {
  if (state === 'idle') return null;
  return (
    <span
      className="hidden items-center gap-1.5 text-xs font-medium text-zinc-400 dark:text-zinc-500 sm:flex"
      role="status"
    >
      {state === 'saving' && (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving
        </>
      )}
      {state === 'saved' && (
        <>
          <Cloud className="h-3.5 w-3.5 text-emerald-500" /> Saved
        </>
      )}
      {state === 'error' && (
        <>
          <CloudOff className="h-3.5 w-3.5 text-rose-500" /> Offline
        </>
      )}
    </span>
  );
}

export default function NotesHome() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const { notes, loading, error, syncState, addNote, updateNote, setPinned, deleteNote } = useNotes();

  const [query, setQuery] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) || n.description.toLowerCase().includes(q)
    );
  }, [notes, query]);

  const pinnedNotes = filtered.filter((n) => n.pinned);
  const otherNotes = filtered.filter((n) => !n.pinned);

  const openNewNote = () => {
    setEditingNote(null);
    setEditorOpen(true);
  };

  const openEditNote = (note: Note) => {
    setEditingNote(note);
    setEditorOpen(true);
  };

  const handleSave = (draft: NoteDraft) => {
    if (editingNote) updateNote(editingNote.id, draft);
    else addNote(draft);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-100 via-zinc-50 to-zinc-100 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur-lg dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <h1 className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-zinc-950 shadow-sm">
                <StickyNote className="h-5 w-5" />
              </span>
              Notes
            </h1>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="rounded-full p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
              <ProfileMenu />
            </div>
          </div>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes…"
              aria-label="Search notes"
              className="w-full rounded-full border border-zinc-200 bg-zinc-100 py-2.5 pl-10 pr-10 text-sm outline-none transition-colors placeholder:text-zinc-400 focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/30 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:bg-zinc-900"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <SyncBadge state={syncState} />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-32 pt-6 sm:px-6">
        <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
          Welcome back, <span className="font-semibold text-zinc-700 dark:text-zinc-200">{getDisplayName(user)}</span>.
        </p>

        {error && (
          <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-40 animate-pulse rounded-2xl border border-zinc-200 bg-white/60 dark:border-zinc-800 dark:bg-zinc-900/60"
              />
            ))}
          </div>
        ) : notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24 text-center animate-fade-up">
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <StickyNote className="h-8 w-8" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold">No notes yet</h2>
              <p className="mt-1 max-w-xs text-sm text-zinc-500 dark:text-zinc-400">
                Tap the plus button to capture your first thought. It saves automatically.
              </p>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-24 text-center animate-fade-up">
            <Search className="h-8 w-8 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No notes match “{query.trim()}”.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {pinnedNotes.length > 0 && (
              <section>
                <h2 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Pinned
                  <span className="text-zinc-300 dark:text-zinc-600">{pinnedNotes.length}</span>
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {pinnedNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onEdit={openEditNote}
                      onDelete={(n) => deleteNote(n.id)}
                      onTogglePin={(n) => setPinned(n.id, !n.pinned)}
                    />
                  ))}
                </div>
              </section>
            )}
            {otherNotes.length > 0 && (
              <section>
                {pinnedNotes.length > 0 && (
                  <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    Others
                  </h2>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {otherNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onEdit={openEditNote}
                      onDelete={(n) => deleteNote(n.id)}
                      onTogglePin={(n) => setPinned(n.id, !n.pinned)}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <button
        type="button"
        onClick={openNewNote}
        aria-label="Add new note"
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-amber-400 text-zinc-950 shadow-lg shadow-amber-400/30 transition-all duration-200 hover:bg-amber-300 hover:shadow-xl hover:shadow-amber-400/40 active:scale-90 sm:bottom-8 sm:right-8"
      >
        <Plus className="h-7 w-7" strokeWidth={2.5} />
      </button>

      <NoteEditor
        open={editorOpen}
        note={editingNote}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
        onDelete={(n) => deleteNote(n.id)}
      />
    </div>
  );
}
