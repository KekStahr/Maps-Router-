import type { TravelMatrix } from "../provider/travelMatrixProvider";
import type { GeoapifyMatrixResponse } from "./geoapifyTypes";

/** Liest `sources_to_targets[quelle][ziel]` anhand der mitgelieferten Indizes (relativ zur Anfrage). */
export function mapGeoapifyMatrixResponse(response: GeoapifyMatrixResponse, rows: number, cols = rows): TravelMatrix {
  const durationsS = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  const distancesM = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (const row of response.sources_to_targets) {
    for (const cell of row) {
      const durationRow = durationsS[cell.source_index];
      const distanceRow = distancesM[cell.source_index];
      if (!durationRow || !distanceRow || cell.target_index >= cols) {
        throw new Error(`Geoapify-Matrix: Index ${cell.source_index}/${cell.target_index} außerhalb`);
      }
      durationRow[cell.target_index] = cell.time;
      distanceRow[cell.target_index] = cell.distance;
    }
  }
  return { durationsS, distancesM };
}
