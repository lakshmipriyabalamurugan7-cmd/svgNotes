import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Note, NoteDraft } from '@/types';

export type SyncState = 'idle' | 'saving' | 'saved' | 'error';

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data, error: err } = await supabase
        .from('notes')
        .select('*')
        .order('pinned', { ascending: false })
        .order('updated_at', { ascending: false });

      if (cancelled) return;
      if (err) {
        setError('Could not load your notes. Please refresh the page.');
      } else {
        setNotes(data ?? []);
      }
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  const flashSaved = useCallback(() => {
    setSyncState('saved');
    setTimeout(() => setSyncState('idle'), 1600);
  }, []);

  const addNote = useCallback(
    async (draft: NoteDraft) => {
      setSyncState('saving');
      const { data, error: err } = await supabase
        .from('notes')
        .insert(draft)
        .select()
        .single();

      if (err || !data) {
        setSyncState('error');
        setError('Could not save the note. Please try again.');
        return false;
      }
      setNotes((prev) => [data as Note, ...prev]);
      setError(null);
      flashSaved();
      return true;
    },
    [flashSaved]
  );

  const updateNote = useCallback(
    (id: string, draft: NoteDraft) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);

      setNotes((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, ...draft, updated_at: new Date().toISOString() } : n
        )
      );
      setSyncState('saving');

      saveTimer.current = setTimeout(async () => {
        const { error: err } = await supabase
          .from('notes')
          .update(draft)
          .eq('id', id);

        if (err) {
          setSyncState('error');
          setError('Could not save your changes.');
        } else {
          setError(null);
          flashSaved();
        }
      }, 600);
    },
    [flashSaved]
  );

  const setPinned = useCallback(
    async (id: string, pinned: boolean) => {
      setNotes((prev) =>
        [...prev.map((n) => (n.id === id ? { ...n, pinned } : n))].sort(
          (a, b) =>
            Number(b.pinned) - Number(a.pinned) ||
            b.updated_at.localeCompare(a.updated_at)
        )
      );
      setSyncState('saving');
      const { error: err } = await supabase
        .from('notes')
        .update({ pinned })
        .eq('id', id);

      if (err) {
        setSyncState('error');
        setError('Could not update the pin.');
      } else {
        setError(null);
        flashSaved();
      }
    },
    [flashSaved]
  );

  const deleteNote = useCallback(
    async (id: string) => {
      const snapshot = notes;
      setNotes((prev) => prev.filter((n) => n.id !== id));
      setSyncState('saving');
      const { error: err } = await supabase.from('notes').delete().eq('id', id);

      if (err) {
        setNotes(snapshot);
        setSyncState('error');
        setError('Could not delete the note.');
      } else {
        setError(null);
        flashSaved();
      }
    },
    [flashSaved, notes]
  );

  return {
    notes,
    loading,
    error,
    syncState,
    addNote,
    updateNote,
    setPinned,
    deleteNote,
  };
}
