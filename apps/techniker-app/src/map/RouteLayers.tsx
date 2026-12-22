import { GeoJSONSource, Layer } from "@maplibre/maplibre-react-native";
import type { LatLng } from "@maps/domain";
import { routeStyle } from "@maps/design-tokens";

interface Props {
  /** Noch nicht gefahrener Teil des aktuellen Abschnitts. */
  readonly current: readonly LatLng[] | undefined;
  /** Der Abschnitt danach, hell und blass. */
  readonly upcoming: readonly LatLng[] | undefined;
}

const toLine = (points: readonly LatLng[] | undefined): GeoJSON.FeatureCollection => ({
  type: "FeatureCollection",
  features:
    points && points.length > 1
      ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: points.map((p) => [p.lng, p.lat]) } }]
      : [],
});

const LAYOUT = { "line-cap": "round", "line-join": "round" } as const;

/** Reihenfolge von unten nach oben: nächster Abschnitt, Kontur, aktueller Abschnitt. */
export function RouteLayers({ current, upcoming }: Props) {
  return (
    <>
      <GeoJSONSource id="route-upcoming" data={toLine(upcoming)}>
        <Layer
          id="route-upcoming-line"
          type="line"
          layout={LAYOUT}
          paint={{
            "line-color": routeStyle.upcoming.color,
            "line-width": routeStyle.upcoming.width,
            "line-opacity": routeStyle.upcoming.opacity,
          }}
        />
      </GeoJSONSource>
      <GeoJSONSource id="route-current" data={toLine(current)}>
        <Layer
          id="route-current-casing"
          type="line"
          layout={LAYOUT}
          paint={{
            "line-color": routeStyle.currentCasing.color,
            "line-width": routeStyle.currentCasing.width,
            "line-opacity": routeStyle.currentCasing.opacity,
          }}
        />
        <Layer
          id="route-current-line"
          type="line"
          layout={LAYOUT}
          paint={{
            "line-color": routeStyle.current.color,
            "line-width": routeStyle.current.width,
            "line-opacity": routeStyle.current.opacity,
          }}
        />
      </GeoJSONSource>
    </>
  );
}
