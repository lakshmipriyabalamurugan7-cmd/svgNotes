export interface NoteColor {
  id: string;
  label: string;
  card: string;
  swatch: string;
}

export const NOTE_COLORS: NoteColor[] = [
  {
    id: 'default',
    label: 'Paper',
    card: 'bg-white border-zinc-200 dark:bg-zinc-900 dark:border-zinc-700/80',
    swatch: 'bg-zinc-400',
  },
  {
    id: 'amber',
    label: 'Amber',
    card: 'bg-amber-50 border-amber-200 dark:bg-amber-950/50 dark:border-amber-800/70',
    swatch: 'bg-amber-400',
  },
  {
    id: 'green',
    label: 'Mint',
    card: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/50 dark:border-emerald-800/70',
    swatch: 'bg-emerald-400',
  },
  {
    id: 'sky',
    label: 'Sky',
    card: 'bg-sky-50 border-sky-200 dark:bg-sky-950/50 dark:border-sky-800/70',
    swatch: 'bg-sky-400',
  },
  {
    id: 'rose',
    label: 'Rose',
    card: 'bg-rose-50 border-rose-200 dark:bg-rose-950/50 dark:border-rose-800/70',
    swatch: 'bg-rose-400',
  },
  {
    id: 'violet',
    label: 'Lilac',
    card: 'bg-violet-50 border-violet-200 dark:bg-violet-950/50 dark:border-violet-800/70',
    swatch: 'bg-violet-400',
  },
];

export function getColor(id: string): NoteColor {
  return NOTE_COLORS.find((c) => c.id === id) ?? NOTE_COLORS[0];
}
