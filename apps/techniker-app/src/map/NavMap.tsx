import { Camera, Map, Marker, type CameraRef, type MapRef } from "@maplibre/maplibre-react-native";
import { durations } from "@maps/design-tokens";
import type { GpsFix, LatLng } from "@maps/domain";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import type { Colleague } from "../features/colleagues/livePositionRows";
import { theme } from "../ui/theme";
import { VanIcon } from "../ui/VanIcon";
import type { SpeedCamera } from "../features/speed-cameras/nextCamera";
import { CameraIcon } from "../features/speed-cameras/CameraIcon";
import { OWN_CAR_SIZE, OwnCar } from "./OwnCar";
import { FOCUS_PITCH, FOCUS_ZOOM } from "../features/navigation/arrivalFocus";
import { RouteLayers } from "./RouteLayers";
import { TargetHighlight } from "./TargetHighlight";
import { useTargetBuilding } from "./useTargetBuilding";
import { MAP_STYLE_URL, useNavigationStyle } from "./useNavigationStyle";

interface Props {
  /** Fahrmodus: Kamera folgt mit Neigung, Karte ohne Geschäfte. Sonst Übersicht. */
  readonly navigating: boolean;
  readonly fix: GpsFix | null;
  readonly colleagues: readonly Colleague[];
  /** Blitzer in der Nähe (Standblitzer und mobile), nur wenn die Warnung an ist. */
  readonly cameras?: readonly SpeedCamera[] | undefined;
  readonly target?: LatLng | undefined;
  /** Kurz vor dem Ziel: näher heranzoomen und das Gebäude markieren. */
  readonly focus?: boolean | undefined;
  readonly currentLine?: readonly LatLng[] | undefined;
  readonly upcomingLine?: readonly LatLng[] | undefined;
}

const PITCH = 45;
/** Wie weit oben der Kartenmittelpunkt liegt: das Auto steht im unteren Drittel. */
const TOP_PADDING_SHARE = 0.4;

export function NavMap({ navigating, fix, colleagues, cameras, target, focus = false, currentLine, upcomingLine }: Props) {
  const camera = useRef<CameraRef>(null);
  const map = useRef<MapRef>(null);
  const lastBearing = useRef(0);
  const styles_ = useNavigationStyle();
  const [height, setHeight] = useState(0);

  // Fahrtrichtung nur bei echter Bewegung übernehmen, sonst dreht sich die Karte im Stand.
  if (fix?.headingDeg !== undefined && (fix.speedMps ?? 0) >= 1) lastBearing.current = fix.headingDeg;
  const bearing = navigating ? lastBearing.current : 0;
  const topPadding = navigating ? Math.round(height * TOP_PADDING_SHARE) : 0;
  const zoomed = navigating && focus && !!target;
  const building = useTargetBuilding(map, styles_.reduced, target, zoomed);

  useEffect(() => {
    if (!fix) return;
    try {
      camera.current?.easeTo({
        center: [fix.lng, fix.lat],
        zoom: zoomed ? FOCUS_ZOOM : navigating ? 17 : 14,
        pitch: zoomed ? FOCUS_PITCH : navigating ? PITCH : 0,
        bearing,
        padding: { top: topPadding, bottom: 0, left: 0, right: 0 },
        duration: navigating ? durations.cameraFollow : durations.normal,
        easing: navigating ? "linear" : "ease",
      });
    } catch {
      // Karte ist noch nicht fertig geladen; die nächste Position klappt.
    }
  }, [fix, navigating, zoomed, bearing, topPadding]);

  return (
    <View style={StyleSheet.absoluteFill} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      <Map
        ref={map}
        style={StyleSheet.absoluteFill}
        mapStyle={(navigating ? styles_.reduced : styles_.full) ?? MAP_STYLE_URL}
        compass={false}
        logo={false}
        touchRotate={!navigating}
        touchPitch={!navigating}
      >
        <Camera ref={camera} initialViewState={{ center: fix ? [fix.lng, fix.lat] : [10.4, 51.1], zoom: fix ? 14 : 5 }} />
        {zoomed && target && <TargetHighlight building={building} target={target} />}
        <RouteLayers current={currentLine} upcoming={upcomingLine} />
        {(cameras ?? []).map((c) => (
          <Marker key={c.id} id={`camera-${c.id}`} lngLat={[c.position.lng, c.position.lat]} anchor="center">
            <CameraIcon kind={c.kind} size={34} />
          </Marker>
        ))}
        {colleagues.map((c) => (
          <Marker key={c.id} id={`colleague-${c.id}`} lngLat={[c.lng, c.lat]} anchor="center">
            <VanIcon size={30} color={theme.colleague} />
          </Marker>
        ))}
        {target && (
          <Marker id="target" lngLat={[target.lng, target.lat]} anchor="center">
            <View style={styles.target} accessibilityLabel="Ziel" />
          </Marker>
        )}
        {!navigating && fix && (
          <Marker id="own-car" lngLat={[fix.lng, fix.lat]} anchor="center">
            <OwnCar rotation={fix.headingDeg ?? 0} />
          </Marker>
        )}
      </Map>
      {navigating && fix && height > 0 && (
        // Die Kamera hält das Auto fest in der Mitte der verschobenen Fläche: also fest zeichnen, das ruckelt nicht.
        <View pointerEvents="none" style={[styles.fixedCar, { top: (height + topPadding) / 2 - OWN_CAR_SIZE / 2 }]}>
          <OwnCar />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  target: { width: 26, height: 26, borderRadius: 13, backgroundColor: theme.amber, borderWidth: 4, borderColor: theme.ink },
  fixedCar: { position: "absolute", left: 0, right: 0, alignItems: "center" },
});
