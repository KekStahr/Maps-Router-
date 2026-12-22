/** Anfangs sind alle Techniker gewählt. */
export const allIds = (technicians: readonly { readonly id: string }[]): ReadonlySet<string> => new Set(technicians.map((t) => t.id));

export function toggle(selected: ReadonlySet<string>, id: string): ReadonlySet<string> {
  const next = new Set(selected);
  if (!next.delete(id)) next.add(id);
  return next;
}

/** "Alle auswählen": sind schon alle gewählt, wird alles abgewählt. */
export function toggleAll(selected: ReadonlySet<string>, technicians: readonly { readonly id: string }[]): ReadonlySet<string> {
  return technicians.every((t) => selected.has(t.id)) ? new Set() : allIds(technicians);
}

/** Suche im Namen, ohne Groß- und Kleinschreibung. */
export const matches = (name: string, query: string) => name.toLowerCase().includes(query.trim().toLowerCase());
