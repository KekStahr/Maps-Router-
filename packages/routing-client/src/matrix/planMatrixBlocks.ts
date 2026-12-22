/** Teil-Anfrage: diese Quellen zu diesen Zielen (Indizes in die Punktliste). */
export interface MatrixBlock {
  readonly sources: number[];
  readonly targets: number[];
}

const chunks = (items: readonly number[], size: number): number[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));

/** Rechteck in Blöcke mit höchstens `maxCells` Zellen; möglichst quadratisch, das kostet bei Geoapify am wenigsten. */
function split(sources: number[], targets: number[], maxCells: number): MatrixBlock[] {
  if (sources.length * targets.length <= maxCells) return [{ sources, targets }];
  const side = Math.floor(Math.sqrt(maxCells));
  const sChunk = sources.length <= side ? sources.length : targets.length <= side ? Math.floor(maxCells / targets.length) : side;
  const tChunk = Math.floor(maxCells / sChunk);
  return chunks(sources, sChunk).flatMap((s) => chunks(targets, tChunk).map((t) => ({ sources: s, targets: t })));
}

/**
 * Plant die Anfragen für die fehlenden Zellen. Quellen mit denselben fehlenden Zielen kommen in ein Rechteck:
 * ein neuer Punkt zwischen bekannten kostet so nur seine Zeile und seine Spalte.
 */
export function planMatrixBlocks(missing: readonly (readonly boolean[])[], maxCells: number): MatrixBlock[] {
  const groups = new Map<string, MatrixBlock>();
  missing.forEach((row, source) => {
    const targets = row.flatMap((m, target) => (m ? [target] : []));
    if (targets.length === 0) return;
    const key = targets.join(",");
    const group = groups.get(key);
    if (group) group.sources.push(source);
    else groups.set(key, { sources: [source], targets });
  });
  return [...groups.values()].flatMap((g) => split(g.sources, g.targets, maxCells));
}
