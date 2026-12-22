/** Nur die Teile einer Kartenstil-Ebene, die wir zum Filtern brauchen. */
interface StyleLayerLike {
  readonly type: string;
  readonly "source-layer"?: string;
  readonly layout?: Record<string, unknown>;
}

/**
 * Stil für die Fahrt: keine Geschäfte, Symbole oder Ortsnamen, nur Straßennamen.
 * Flächen, Linien und Hintergrund bleiben (die Karte bleibt farbig). Gilt für das OpenMapTiles-Schema (OpenFreeMap).
 */
export function reduceStyleForNavigation<S extends { readonly layers: readonly StyleLayerLike[] }>(style: S): S {
  const keep = (layer: StyleLayerLike): boolean => {
    if (layer.type !== "symbol") return true;
    // Straßenschilder (Nummern) haben ein Bild: raus. Der Straßenname hat nur Text.
    return layer["source-layer"] === "transportation_name" && layer.layout?.["icon-image"] === undefined;
  };
  return { ...style, layers: style.layers.filter(keep) };
}

const GERMAN_NAME = ["coalesce", ["get", "name:de"], ["get", "name"]];

/**
 * Deutsche Namen (`name:de`, sonst `name`) für Beschriftungen, die einen Namen zeigen.
 * Ebenen mit Nummern (`ref`) oder Straßenschildern bleiben, wie sie sind.
 */
export function germanLabels<S extends { readonly layers: readonly StyleLayerLike[] }>(style: S): S {
  const layers = style.layers.map((layer) => {
    const field = layer.layout?.["text-field"];
    if (layer.type !== "symbol" || field === undefined || layer.layout?.["icon-image"] !== undefined) return layer;
    if (!JSON.stringify(field).includes("name")) return layer;
    return { ...layer, layout: { ...layer.layout, "text-field": GERMAN_NAME } };
  });
  return { ...style, layers };
}
