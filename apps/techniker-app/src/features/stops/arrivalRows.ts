import type { AppStop } from "../tour/toStops";
import { telUrl } from "./text";

export type ArrivalRow =
  | { readonly kind: "name"; readonly text: string }
  | { readonly kind: "address"; readonly text: string }
  | { readonly kind: "phone"; readonly text: string; readonly url: string }
  | { readonly kind: "floor"; readonly text: string }
  | { readonly kind: "info"; readonly text: string };

/** Was das Fenster bei Ankunft zeigt, in fester Reihenfolge: Name, Adresse, Telefon, Etage, Info. Leeres fehlt. */
export function arrivalRows(stop: Pick<AppStop, "label" | "address" | "phone" | "floor" | "note">): ArrivalRow[] {
  const rows: ArrivalRow[] = [{ kind: "name", text: stop.label }, { kind: "address", text: stop.address }];
  const url = telUrl(stop.phone);
  if (stop.phone && url) rows.push({ kind: "phone", text: stop.phone.trim(), url });
  if (stop.floor?.trim()) rows.push({ kind: "floor", text: stop.floor.trim() });
  if (stop.note?.trim()) rows.push({ kind: "info", text: stop.note.trim() });
  return rows;
}
