import { theme } from "../ui/theme";
import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

export const OWN_CAR_SIZE = 48;

/** Eigenes Auto: türkiser Kreis mit dunklem Pfeil nach oben. `rotation` dreht ihn (Karte mit Norden oben). */
export function OwnCar({ rotation = 0 }: { readonly rotation?: number }) {
  return (
    <View style={[styles.circle, { transform: [{ rotate: `${rotation}deg` }] }]} accessibilityLabel="Dein Auto">
      <Svg width={28} height={28} viewBox="0 0 28 28">
        <Path d="M14 3 L23 24 L14 19 L5 24 Z" fill="#0E1A2B" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: OWN_CAR_SIZE,
    height: OWN_CAR_SIZE,
    borderRadius: OWN_CAR_SIZE / 2,
    backgroundColor: theme.accent,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
});
