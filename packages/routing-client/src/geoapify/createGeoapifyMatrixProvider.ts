import type { LatLng } from "@maps/domain";
import { fetchJson } from "../http/fetchJson";
import type { TravelMatrix, TravelMatrixProvider } from "../provider/travelMatrixProvider";
import { buildGeoapifyMatrixRequest } from "./buildGeoapifyMatrixRequest";
import { toClientOptions, type GeoapifyOptions } from "./geoapifyOptions";
import type { GeoapifyMatrixResponse } from "./geoapifyTypes";
import { mapGeoapifyMatrixResponse } from "./mapGeoapifyMatrixResponse";

/** Geoapify Route Matrix als `TravelMatrixProvider` (laut Doku bis 1000 Orte). */
export function createGeoapifyMatrixProvider(options: GeoapifyOptions): TravelMatrixProvider {
  const clientOptions = toClientOptions(options);
  return {
    async matrix(points: readonly LatLng[]): Promise<TravelMatrix> {
      if (points.length === 0) return { durationsS: [], distancesM: [] };
      const response = await fetchJson({
        options: clientOptions,
        path: `/v1/routematrix?apiKey=${encodeURIComponent(options.apiKey)}`,
        jsonBody: buildGeoapifyMatrixRequest(points),
      });
      return mapGeoapifyMatrixResponse(response as GeoapifyMatrixResponse, points.length);
    },
  };
}
