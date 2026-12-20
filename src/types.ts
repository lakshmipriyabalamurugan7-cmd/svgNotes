export interface Note {
  id: string;
  title: string;
  description: string;
  color: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

export type NoteDraft = Pick<Note, 'title' | 'description' | 'color' | 'pinned'>;
