import { useCallback, useEffect, useState } from "react";
import type { FieldNoteEntry, NatureObservation } from "../types/nature";

export const NOTEBOOK_STORAGE_KEY = "react-nature-atlas:notebook:v1";

function readInitialNotebook(): FieldNoteEntry[] {
  try {
    const raw = window.localStorage.getItem(NOTEBOOK_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is FieldNoteEntry =>
        typeof entry === "object" &&
        entry !== null &&
        typeof (entry as FieldNoteEntry).observation?.id === "number" &&
        typeof (entry as FieldNoteEntry).note === "string",
    );
  } catch {
    return [];
  }
}

export function useFieldNotebook() {
  const [entries, setEntries] = useState<FieldNoteEntry[]>(readInitialNotebook);

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTEBOOK_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage quota errors
    }
  }, [entries]);

  const getEntry = useCallback(
    (observationId: number) => entries.find((item) => item.observation.id === observationId) ?? null,
    [entries],
  );

  const isSaved = useCallback(
    (observationId: number) => entries.some((item) => item.observation.id === observationId),
    [entries],
  );

  const toggleFavorite = useCallback((observation: NatureObservation) => {
    setEntries((prev) => {
      const exists = prev.some((item) => item.observation.id === observation.id);
      if (exists) {
        return prev.filter((item) => item.observation.id !== observation.id);
      }
      return [
        {
          observation,
          note: "",
          savedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  }, []);

  const saveFieldNote = useCallback((observation: NatureObservation, note: string) => {
    const trimmed = note.trim();
    setEntries((prev) => {
      const index = prev.findIndex((item) => item.observation.id === observation.id);
      if (index >= 0) {
        const next = [...prev];
        next[index] = {
          ...next[index],
          observation,
          note: trimmed,
        };
        return next;
      }
      return [
        {
          observation,
          note: trimmed,
          savedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  }, []);

  const removeEntry = useCallback((observationId: number) => {
    setEntries((prev) => prev.filter((item) => item.observation.id !== observationId));
  }, []);

  const clearNotebook = useCallback(() => {
    setEntries([]);
  }, []);

  return {
    entries,
    getEntry,
    isSaved,
    toggleFavorite,
    saveFieldNote,
    removeEntry,
    clearNotebook,
  };
}
