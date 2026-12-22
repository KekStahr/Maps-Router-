import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import type { LatLng } from "@maps/domain";
import { useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BigButton } from "../../ui/BigButton";
import { theme } from "../../ui/theme";
import { LoadingScreen } from "../loading/LoadingScreen";
import { ReportCameraScreen } from "../speed-cameras/ReportCameraScreen";
import { CameraSection } from "./CameraSection";
import { HomeAddressSection } from "./HomeAddressSection";
import { SettingsSection, settingsText } from "./SettingsSection";
import { StartSection } from "./StartSection";
import { useSettingsData } from "./useSettingsData";

interface Props {
  readonly userId: string;
  readonly onClose: () => void;
  /** Nach neuer Heimadresse: die laufende App kennt dann die neue Position. */
  readonly onHomeChanged: (home: LatLng) => void;
  readonly onSignOut: () => void;
}

/** Einstellungen des Technikers: Zuhause, Tagesstart, Blitzerwarner, Quellen, Abmelden. */
export function SettingsScreen({ userId, onClose, onHomeChanged, onSignOut }: Props) {
  const { state, reload } = useSettingsData(userId);
  const [cameraOn, setCameraOn] = useState<boolean | null>(null);
  const [reporting, setReporting] = useState(false);

  if (reporting) return <ReportCameraScreen onClose={() => setReporting(false)} />;
  if (state.status !== "ready") {
    return (
      <LoadingScreen
        error={state.status === "error" ? state.message : null}
        onRetry={() => void reload()}
        onCancel={state.status === "error" ? onClose : undefined}
      />
    );
  }
  const d = state.data;
  const showAttribution = d.camerasAllowed && (cameraOn ?? d.cameraSwitch);
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title} accessibilityRole="header">
        Einstellungen
      </Text>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <HomeAddressSection userId={userId} address={d.homeAddress} onSaved={(a) => onHomeChanged(a.position)} />
        <StartSection userId={userId} value={d.startFrom} branchName={d.branchName} />
        {d.camerasAllowed && <CameraSection initial={d.cameraSwitch} dataAvailable={d.camerasAvailable} onChange={setCameraOn} onReport={() => setReporting(true)} />}
        <SettingsSection title="Quellen">
          <Text style={settingsText.muted}>Karte: © OpenStreetMap, OpenFreeMap</Text>
          {showAttribution && <Text style={settingsText.muted}>Blitzer: © OpenStreetMap-Mitwirkende (ODbL)</Text>}
        </SettingsSection>
        <BigButton label="Abmelden" onPress={onSignOut} variant="secondary" compact />
      </ScrollView>
      <BigButton label="Zurück" onPress={onClose} variant="secondary" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.ink, padding: spacing.md, gap: spacing.md },
  title: { fontSize: fontSizes.title + 4, fontWeight: fontWeights.bold, color: theme.text },
  content: { gap: spacing.md, paddingBottom: spacing.md },
});
