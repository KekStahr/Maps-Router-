import type { LatLng } from "@maps/domain";
import { fetchJson } from "../http/fetchJson";
import type { MatrixCell, MatrixCellCache } from "../matrix/matrixCellCache";
import { planMatrixBlocks } from "../matrix/planMatrixBlocks";
import type { TravelMatrix, TravelMatrixProvider } from "../provider/travelMatrixProvider";
import { buildGeoapifyMatrixRequest } from "./buildGeoapifyMatrixRequest";
import { toClientOptions, type GeoapifyOptions } from "./geoapifyOptions";
import type { GeoapifyMatrixResponse } from "./geoapifyTypes";
import { mapGeoapifyMatrixResponse } from "./mapGeoapifyMatrixResponse";

/** Geoapify liefert höchstens 1000 Werte (Quellen × Ziele) pro Anfrage. */
export const GEOAPIFY_MAX_CELLS = 1000;

export interface GeoapifyMatrixOptions extends GeoapifyOptions {
  /** Bekannte Zellen werden nicht neu angefragt (kostet keine Credits). */
  readonly cache?: MatrixCellCache;
  readonly maxCells?: number;
}

/** 5 Nachkommastellen ≈ 1 m: dieselbe Adresse trifft immer denselben Eintrag. */
const pointKey = (p: LatLng) => `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;

/**
 * Geoapify Route Matrix als `TravelMatrixProvider`. Gleiche Punkte zählen einmal, bekannte Zellen kommen aus dem
 * Cache, der Rest geht in Blöcken mit höchstens 1000 Zellen raus und wird zusammengesetzt.
 */
export function createGeoapifyMatrixProvider(options: GeoapifyMatrixOptions): TravelMatrixProvider {
  const clientOptions = toClientOptions(options);
  const maxCells = options.maxCells ?? GEOAPIFY_MAX_CELLS;
  const mode = "drive";
  return {
    async matrix(points: readonly LatLng[]): Promise<TravelMatrix> {
      const keys = points.map(pointKey);
      const unique = [...new Set(keys)];
      const uniquePoints = unique.map((k) => points[keys.indexOf(k)] as LatLng);
      const cellKey = (s: number, t: number) => `${mode}|${unique[s]}|${unique[t]}`;
      const known = new Map<string, MatrixCell>();
      const missing = unique.map((_, s) =>
        unique.map((_, t) => {
          const cached = options.cache?.get(cellKey(s, t));
          if (cached) known.set(cellKey(s, t), cached);
          return !cached;
        }),
      );
      // Nacheinander: schont die Anfragen pro Sekunde beim Anbieter.
      for (const block of planMatrixBlocks(missing, maxCells)) {
        const response = await fetchJson({
          options: clientOptions,
          path: `/v1/routematrix?apiKey=${encodeURIComponent(options.apiKey)}`,
          jsonBody: buildGeoapifyMatrixRequest(block.sources.map((s) => uniquePoints[s] as LatLng), block.targets.map((t) => uniquePoints[t] as LatLng)),
        });
        const part = mapGeoapifyMatrixResponse(response as GeoapifyMatrixResponse, block.sources.length, block.targets.length);
        block.sources.forEach((s, i) =>
          block.targets.forEach((t, j) => {
            const cell = { timeS: part.durationsS[i]?.[j] ?? 0, distanceM: part.distancesM[i]?.[j] ?? 0 };
            known.set(cellKey(s, t), cell);
            options.cache?.set(cellKey(s, t), cell);
          }),
        );
      }
      const index = keys.map((k) => unique.indexOf(k));
      const at = (s: number, t: number) => known.get(cellKey(index[s] as number, index[t] as number)) as MatrixCell;
      return {
        durationsS: points.map((_, s) => points.map((_, t) => at(s, t).timeS)),
        distancesM: points.map((_, s) => points.map((_, t) => at(s, t).distanceM)),
      };
    },
  };
}
