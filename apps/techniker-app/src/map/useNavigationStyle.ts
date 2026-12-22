import type { StyleSpecification } from "@maplibre/maplibre-react-native";
import { useEffect, useState } from "react";
import { germanLabels, reduceStyleForNavigation } from "./reduceStyle";

export const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

interface Styles {
  /** Übersicht: voller Stil mit deutschen Namen. */
  readonly full: StyleSpecification;
  /** Fahrt: dazu ohne Geschäfte und Ortsnamen. */
  readonly reduced: StyleSpecification;
}

let cached: Styles | undefined;

/**
 * Kartenstile, einmal geladen und gemerkt. Klappt das Laden nicht, sind beide `undefined`:
 * dann gilt der Stil direkt von der URL (englische Namen, volle Beschriftung).
 */
export function useNavigationStyle(): { full?: StyleSpecification; reduced?: StyleSpecification } {
  const [styles, setStyles] = useState(cached);
  useEffect(() => {
    if (cached) return;
    let alive = true;
    fetch(MAP_STYLE_URL)
      .then((r) => r.json() as Promise<StyleSpecification>)
      .then((raw) => {
        const full = germanLabels(raw);
        cached = { full, reduced: reduceStyleForNavigation(full) };
        if (alive) setStyles(cached);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  return styles ?? {};
}
