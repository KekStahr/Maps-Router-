import type { BranchIcon } from "@maps/backend-client";

export const BRANCH_ICONS: readonly { readonly id: BranchIcon; readonly label: string }[] = [
  { id: "haus", label: "Haus" },
  { id: "werkstatt", label: "Werkstatt" },
  { id: "lager", label: "Lager" },
  { id: "buero", label: "Büro" },
];

// Eigene, einfache Linienzeichnungen (24 x 24, Farbe über currentColor). Keine Bilddateien, nichts aus dem Netz.
const PATHS: Readonly<Record<BranchIcon, string>> = {
  haus: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  werkstatt:
    '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z"/>',
  lager: '<path d="M3 21V9l9-5 9 5v12"/><path d="M7 21v-8h10v8"/><path d="M7 17h10"/>',
  buero: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7.5h2M13 7.5h2M9 11.5h2M13 11.5h2"/><path d="M10 21v-4h4v4"/>',
};

/** Unbekannte Werte aus der Datenbank zeigen das Haus. */
export function iconOf(icon: string | null | undefined): BranchIcon {
  return BRANCH_ICONS.some((i) => i.id === icon) ? (icon as BranchIcon) : "haus";
}

/** Inneres SVG (feste Zeichenketten, kein Nutzertext). */
export const iconPaths = (icon: string | null | undefined): string => PATHS[iconOf(icon)];

/** Komplettes SVG für Karten-Marker (DOM statt React). */
export function iconSvg(icon: string | null | undefined, size: number): string {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconPaths(icon)}</svg>`;
}
