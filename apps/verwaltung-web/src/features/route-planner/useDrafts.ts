import { useCallback, useState } from "react";
import { emptyDraft, type Draft } from "./draft";

/** Ein Entwurf pro Techniker, damit beim Wechsel nichts verloren geht oder vermischt wird. */
export function useDrafts() {
  const [drafts, setDrafts] = useState<Readonly<Record<string, Draft>>>({});

  const draftOf = useCallback((technicianId: string): Draft => drafts[technicianId] ?? emptyDraft, [drafts]);

  const update = useCallback((technicianId: string, change: (draft: Draft) => Draft) => {
    setDrafts((all) => ({ ...all, [technicianId]: change(all[technicianId] ?? emptyDraft) }));
  }, []);

  const clear = useCallback((technicianId: string) => {
    setDrafts((all) => {
      const { [technicianId]: _removed, ...rest } = all;
      return rest;
    });
  }, []);

  return { draftOf, update, clear };
}
