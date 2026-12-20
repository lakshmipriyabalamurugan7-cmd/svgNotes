import { Clock, Pin, PinOff, Trash2, Pencil } from 'lucide-react';
import type { Note } from '@/types';
import { getColor } from '@/lib/noteColors';
import { formatDateTime, relativeTime } from '@/lib/formatDate';

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
  onTogglePin: (note: Note) => void;
}

export function NoteCard({ note, onEdit, onDelete, onTogglePin }: NoteCardProps) {
  const color = getColor(note.color);

  return (
    <div
      className={`group relative flex flex-col rounded-2xl border p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-within:ring-2 focus-within:ring-amber-400/60 ${color.card} animate-fade-up`}
    >
      <button
        type="button"
        onClick={() => onTogglePin(note)}
        aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
        title={note.pinned ? 'Unpin note' : 'Pin note'}
        className={`absolute right-3 top-3 rounded-full p-1.5 transition-colors ${
          note.pinned
            ? 'text-amber-500 hover:bg-amber-500/10'
            : 'text-zinc-400 opacity-0 hover:bg-zinc-500/10 hover:text-zinc-600 focus:opacity-100 group-hover:opacity-100 dark:text-zinc-500 dark:hover:text-zinc-300'
        }`}
      >
        {note.pinned ? <Pin className="h-4 w-4 fill-current" /> : <PinOff className="h-4 w-4" />}
      </button>

      <button
        type="button"
        onClick={() => onEdit(note)}
        className="flex flex-1 flex-col gap-2 px-1 pt-1 pr-9 text-left"
        aria-label={`Edit note: ${note.title}`}
      >
        <h3 className="font-display text-base font-semibold leading-snug pr-2 break-words">
          {note.title}
        </h3>
        {note.description && (
          <p className="font-serif text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap break-words line-clamp-6">
            {note.description}
          </p>
        )}
        <span className="mt-auto flex items-center gap-1.5 pt-3 text-xs text-zinc-400 dark:text-zinc-500">
          <Clock className="h-3.5 w-3.5" />
          <time dateTime={note.updated_at} title={`Created ${formatDateTime(note.created_at)}`}>
            {relativeTime(note.updated_at)}
          </time>
        </span>
      </button>

      <div className="pointer-events-none absolute bottom-3 right-3 flex gap-1 opacity-0 transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100">
        <button
          type="button"
          onClick={() => onEdit(note)}
          aria-label="Edit note"
          className="rounded-full bg-white/80 p-1.5 text-zinc-500 shadow-sm backdrop-blur transition-colors hover:text-zinc-900 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(note)}
          aria-label="Delete note"
          className="rounded-full bg-white/80 p-1.5 text-zinc-500 shadow-sm backdrop-blur transition-colors hover:text-rose-600 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:text-rose-400"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
