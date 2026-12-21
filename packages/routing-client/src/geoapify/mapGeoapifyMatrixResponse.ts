import type { TravelMatrix } from "../provider/travelMatrixProvider";
import type { GeoapifyMatrixResponse } from "./geoapifyTypes";

/** Liest `sources_to_targets[quelle][ziel]` anhand der mitgelieferten Indizes. */
export function mapGeoapifyMatrixResponse(response: GeoapifyMatrixResponse, size: number): TravelMatrix {
  const durationsS = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  const distancesM = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  for (const row of response.sources_to_targets) {
    for (const cell of row) {
      const durationRow = durationsS[cell.source_index];
      const distanceRow = distancesM[cell.source_index];
      if (!durationRow || !distanceRow) throw new Error(`Geoapify-Matrix: Index ${cell.source_index} außerhalb`);
      durationRow[cell.target_index] = cell.time;
      distanceRow[cell.target_index] = cell.distance;
    }
  }
  return { durationsS, distancesM };
}
