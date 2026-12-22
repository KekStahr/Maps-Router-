import { GeoJSONSource, Layer, Marker } from "@maplibre/maplibre-react-native";
import type { LatLng } from "@maps/domain";
import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet } from "react-native";
import { theme } from "../ui/theme";

/** Gebäude als Fläche mit Kontur in der Akzentfarbe; ohne Gebäude ein pulsierender Ring am Punkt. */
export function TargetHighlight({ building, target }: { readonly building: GeoJSON.Feature | null; readonly target: LatLng }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (building) return;
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.out(Easing.ease), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [building, pulse]);

  if (building) {
    return (
      <GeoJSONSource id="target-building" data={{ type: "FeatureCollection", features: [building] }}>
        <Layer id="target-building-fill" type="fill" paint={{ "fill-color": theme.accent, "fill-opacity": 0.45 }} />
        <Layer id="target-building-line" type="line" paint={{ "line-color": theme.accent, "line-width": 3 }} />
      </GeoJSONSource>
    );
  }
  return (
    <Marker id="target-ring" lngLat={[target.lng, target.lat]} anchor="center">
      <Animated.View
        pointerEvents="none"
        style={[styles.ring, { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.6] }) }] }]}
      />
    </Marker>
  );
}

const styles = StyleSheet.create({
  ring: { width: 90, height: 90, borderRadius: 45, borderWidth: 4, borderColor: theme.accent, backgroundColor: "rgba(31,194,174,0.25)" },
});
