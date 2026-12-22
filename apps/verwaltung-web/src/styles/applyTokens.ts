import { colors, dispatchColors, dispatchFont, fontSizes, fontWeights, radii, routeStyle, spacing } from "@maps/design-tokens";

const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Schreibt die Werte aus design-tokens einmal als CSS-Variablen (--color-primary, --route-current-width, --d-live, ...). */
export function applyTokens(root: HTMLElement = document.documentElement): void {
  const set = (name: string, value: string | number, unit = "") => root.style.setProperty(`--${name}`, `${value}${unit}`);
  for (const [key, value] of Object.entries(colors)) set(`color-${kebab(key)}`, value);
  for (const [key, value] of Object.entries(spacing)) set(`space-${key}`, value, "px");
  for (const [key, value] of Object.entries(radii)) set(`radius-${key}`, value, "px");
  for (const [key, value] of Object.entries(fontSizes)) set(`font-${kebab(key)}`, value, "px");
  for (const [key, value] of Object.entries(fontWeights)) set(`weight-${key}`, value);
  for (const [group, style] of Object.entries(routeStyle)) {
    set(`route-${kebab(group)}-color`, style.color);
    set(`route-${kebab(group)}-width`, style.width, "px");
    set(`route-${kebab(group)}-opacity`, style.opacity);
  }
  for (const [key, value] of Object.entries(dispatchColors)) set(`d-${kebab(key)}`, value);
  set("d-font", dispatchFont.family);
  // Das Web ist durchgehend dunkel: die allgemeinen Namen zeigen hier auf die Leitstand-Farben.
  set("color-surface", "#16263C");
  set("color-background", dispatchColors.ink);
  set("color-border", dispatchColors.line);
  set("color-text", dispatchColors.text);
  set("color-text-muted", dispatchColors.muted);
  set("color-primary", dispatchColors.live);
  set("color-on-primary", dispatchColors.onLive);
  set("color-danger", dispatchColors.late);
  set("color-colleague", dispatchColors.idle);
}
