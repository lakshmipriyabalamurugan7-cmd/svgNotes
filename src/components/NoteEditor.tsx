import { useEffect, useState } from 'react';
import { Check, Pin, Trash2, X } from 'lucide-react';
import type { Note, NoteDraft } from '@/types';
import { NOTE_COLORS } from '@/lib/noteColors';
import { formatDateTime } from '@/lib/formatDate';

interface NoteEditorProps {
  open: boolean;
  note: Note | null;
  onClose: () => void;
  onSave: (draft: NoteDraft) => void;
  onDelete: (note: Note) => void;
}

export function NoteEditor({ open, note, onClose, onSave, onDelete }: NoteEditorProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('default');
  const [pinned, setPinned] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(note?.title ?? '');
    setDescription(note?.description ?? '');
    setColor(note?.color ?? 'default');
    setPinned(note?.pinned ?? false);
    setTouched(false);
  }, [open, note]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSave = () => {
    setTouched(true);
    if (!title.trim()) return;
    onSave({ title: title.trim(), description: description.trim(), color, pinned });
    onClose();
  };

  const inputClasses =
    'w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-zinc-900 placeholder-zinc-400 outline-none transition-colors focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/30 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-amber-500 dark:focus:bg-zinc-900';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Close editor"
        onClick={onClose}
        className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm animate-overlay-in"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={note ? 'Edit note' : 'New note'}
        className="relative w-full max-w-lg animate-sheet-up rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl dark:bg-zinc-900"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">{note ? 'Edit note' : 'New note'}</h2>
            {note ? (
              <p className="mt-0.5 text-xs text-zinc-400 dark:text-zinc-500">
                Created {formatDateTime(note.created_at)}
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-zinc-400 dark:text-zinc-500">
                Everything saves automatically
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title"
            autoFocus
            maxLength={120}
            className={`${inputClasses} font-display text-base font-semibold ${
              touched && !title.trim() ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-400/30' : ''
            }`}
          />
          {touched && !title.trim() && (
            <p className="-mt-2 text-xs font-medium text-rose-500">A title is required.</p>
          )}
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write your note…"
            rows={6}
            className={`${inputClasses} font-serif resize-none`}
          />

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                Color
              </p>
              <div className="flex gap-2">
                {NOTE_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.label}
                    aria-label={`${c.label} color`}
                    onClick={() => setColor(c.id)}
                    className={`h-7 w-7 rounded-full ${c.swatch} transition-transform hover:scale-110 ${
                      color === c.id
                        ? 'ring-2 ring-zinc-900 ring-offset-2 ring-offset-white dark:ring-zinc-100 dark:ring-offset-zinc-900'
                        : ''
                    }`}
                  />
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPinned((p) => !p)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                pinned
                  ? 'border-amber-400 bg-amber-50 text-amber-600 dark:border-amber-500 dark:bg-amber-950/60 dark:text-amber-400'
                  : 'border-zinc-200 text-zinc-500 hover:border-zinc-300 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-600'
              }`}
            >
              <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} />
              {pinned ? 'Pinned' : 'Pin'}
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          {note ? (
            <button
              type="button"
              onClick={() => {
                onDelete(note);
                onClose();
              }}
              className="flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-500 transition-colors hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-500 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-700 active:scale-95 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
            >
              <Check className="h-4 w-4" />
              Save note
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
