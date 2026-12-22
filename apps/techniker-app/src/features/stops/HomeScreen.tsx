import { fontSizes, minTouchTarget, spacing } from "@maps/design-tokens";
import type { GpsFix, LatLng } from "@maps/domain";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MapCredit } from "../../map/MapCredit";
import { NavMap } from "../../map/NavMap";
import { BigButton } from "../../ui/BigButton";
import { PANEL_MAX_WIDTH, panel, theme } from "../../ui/theme";
import type { Colleague } from "../colleagues/livePositionRows";

interface Props {
  readonly fix: GpsFix | null;
  readonly colleagues: readonly Colleague[];
  readonly target?: LatLng | undefined;
  /** Oben auf der Karte, z. B. Positions-Anzeige und Pause. */
  readonly statusSlot: ReactNode;
  readonly onShowNotice: () => void;
  readonly onShowSettings: () => void;
  /** Über dem Panel, volle Breite: der Tagesplan. */
  readonly above?: ReactNode;
  /** Das große Panel unten ("Als Nächstes" usw.). */
  readonly children: ReactNode;
}

/** Vollbild-Karte mit eigenem Auto, darüber ein Glas-Panel: ein Bildschirm, ein nächster Schritt. */
export function HomeScreen({ fix, colleagues, target, statusSlot, onShowNotice, onShowSettings, above, children }: Props) {
  return (
    <View style={styles.screen}>
      <NavMap navigating={false} fix={fix} colleagues={colleagues} target={target} />
      <SafeAreaView edges={["top"]} style={styles.top} pointerEvents="box-none">
        {statusSlot}
      </SafeAreaView>
      <SafeAreaView edges={["bottom"]} style={styles.bottom} pointerEvents="box-none">
        {above}
        <View style={styles.card}>
          {children}
          <BigButton compact variant="secondary" label="Einstellungen" onPress={onShowSettings} />
          <Pressable accessibilityRole="link" onPress={onShowNotice} style={styles.link}>
            <Text style={styles.linkText}>Wann wird mein Standort gesendet?</Text>
          </Pressable>
        </View>
        <MapCredit />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.ink },
  top: { position: "absolute", top: 0, left: 0, right: 0, padding: spacing.sm, gap: spacing.sm },
  bottom: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: spacing.sm, gap: spacing.xs },
  card: { ...panel, gap: spacing.md, width: "100%", maxWidth: PANEL_MAX_WIDTH, alignSelf: "center" },
  link: { minHeight: minTouchTarget - 8, justifyContent: "center" },
  linkText: { fontSize: fontSizes.small + 1, color: theme.muted, textDecorationLine: "underline", textAlign: "center" },
});
