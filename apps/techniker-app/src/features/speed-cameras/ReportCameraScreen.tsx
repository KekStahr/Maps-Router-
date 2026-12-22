import { Camera, Map, Marker } from "@maplibre/maplibre-react-native";
import { deleteSpeedCameraReport, loadSpeedCamerasNear, reportSpeedCamera, type NearbySpeedCamera } from "@maps/backend-client";
import { fontSizes, fontWeights, radii, spacing } from "@maps/design-tokens";
import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MapCredit } from "../../map/MapCredit";
import { MAP_STYLE_URL, useNavigationStyle } from "../../map/useNavigationStyle";
import { supabase } from "../../services/supabase";
import { BigButton } from "../../ui/BigButton";
import { theme } from "../../ui/theme";
import { useGpsFix } from "../live-position/useGpsFix";
import { CameraIcon } from "./CameraIcon";
import { KIND_LABEL, type SpeedCameraKind } from "./cameraKind";
import { NEARBY_RADIUS_M } from "./nearby";
import { canReport, EMPTY_REPORT, isStill, reportErrorText, type ReportDraft } from "./reportForm";

const KINDS: readonly SpeedCameraKind[] = ["fest", "mobil"];

/** Vollbild-Karte: Art wählen, Stelle antippen, melden. Die Meldung sehen alle Techniker in der Nähe. */
export function ReportCameraScreen({ onClose }: { readonly onClose: () => void }) {
  const { fix } = useGpsFix();
  const styles_ = useNavigationStyle();
  const [draft, setDraft] = useState<ReportDraft>(EMPTY_REPORT);
  const [own, setOwn] = useState<readonly NearbySpeedCamera[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();

  const here = fix && { lat: fix.lat, lng: fix.lng };
  const key = here ? `${here.lat.toFixed(2)},${here.lng.toFixed(2)}` : "";
  const loadOwn = useCallback(async () => {
    if (!here) return;
    try {
      setOwn((await loadSpeedCamerasNear(supabase, here, NEARBY_RADIUS_M)).filter((c) => c.own));
    } catch {
      // Die eigenen Meldungen fehlen dann nur auf der Karte; Melden geht trotzdem.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => void loadOwn(), [loadOwn]);

  async function send() {
    if (!draft.kind || !draft.spot) return;
    setBusy(true);
    setMessage(undefined);
    try {
      await reportSpeedCamera(supabase, { kind: draft.kind, lat: draft.spot.lat, lng: draft.spot.lng });
      setDraft(EMPTY_REPORT);
      setMessage({ ok: true, text: "Gemeldet. Danke!" });
      await loadOwn();
    } catch (e) {
      setMessage({ ok: false, text: reportErrorText(e) });
    }
    setBusy(false);
  }

  function askDelete(camera: NearbySpeedCamera) {
    Alert.alert("Meldung löschen?", `${KIND_LABEL[camera.kind]}: Er verschwindet für alle.`, [
      { text: "Abbrechen", style: "cancel" },
      {
        text: "Meldung löschen",
        style: "destructive",
        onPress: () =>
          void deleteSpeedCameraReport(supabase, camera.id).then(
            () => loadOwn(),
            (e: unknown) => setMessage({ ok: false, text: reportErrorText(e) }),
          ),
      },
    ]);
  }

  const still = isStill(fix?.speedMps);
  return (
    <View style={styles.screen}>
      <Map
        style={StyleSheet.absoluteFill}
        mapStyle={styles_.full ?? MAP_STYLE_URL}
        compass={false}
        logo={false}
        onPress={(e) => {
          const [lng, lat] = e.nativeEvent.lngLat;
          setDraft((d) => ({ ...d, spot: { lat, lng } }));
        }}
      >
        <Camera initialViewState={{ center: fix ? [fix.lng, fix.lat] : [10.4, 51.1], zoom: fix ? 16 : 5 }} />
        {own.map((c) => (
          <Marker key={c.id} id={`own-${c.id}`} lngLat={[c.lng, c.lat]} anchor="center">
            <Pressable onLongPress={() => askDelete(c)} accessibilityLabel={`${KIND_LABEL[c.kind]}, deine Meldung. Lange drücken zum Löschen`}>
              <CameraIcon kind={c.kind} size={34} />
            </Pressable>
          </Marker>
        ))}
        {draft.spot && (
          <Marker id="spot" lngLat={[draft.spot.lng, draft.spot.lat]} anchor="center">
            {draft.kind ? <CameraIcon kind={draft.kind} size={44} /> : <View style={styles.spot} accessibilityLabel="Gewählte Stelle" />}
          </Marker>
        )}
      </Map>
      <SafeAreaView edges={["bottom", "top"]} style={styles.overlay} pointerEvents="box-none">
        <View style={styles.card}>
          <Text style={styles.title} accessibilityRole="header">
            Blitzer melden
          </Text>
          <View style={styles.kinds} accessibilityRole="radiogroup">
            {KINDS.map((k) => (
              <Pressable
                key={k}
                accessibilityRole="radio"
                accessibilityState={{ checked: draft.kind === k }}
                onPress={() => setDraft((d) => ({ ...d, kind: k }))}
                style={[styles.kind, draft.kind === k && styles.kindOn]}
              >
                <CameraIcon kind={k} size={36} />
                <Text style={styles.kindText}>{KIND_LABEL[k]}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.hint}>
            {draft.spot ? "Tippe auf die Karte, um die Stelle zu ändern." : "Tippe auf der Karte auf die Stelle an der Straße."} Sichtbar für alle Techniker in der Nähe, ohne Namen und Firma.
          </Text>
          {!still && <Text style={styles.warn}>Nur im Stand melden – während der Fahrt ist das Handy tabu.</Text>}
          {still && <Text style={styles.hint}>Nur im Stand melden – während der Fahrt ist das Handy tabu.</Text>}
          {own.length > 0 && <Text style={styles.hint}>Eigene Meldung löschen: Symbol lange drücken.</Text>}
          {message && (
            <Text style={message.ok ? styles.hint : styles.warn} accessibilityRole="alert">
              {message.text}
            </Text>
          )}
          <BigButton label="Melden" busy={busy} disabled={!canReport(draft, fix?.speedMps, busy)} onPress={() => void send()} compact />
          <BigButton label="Zurück" variant="secondary" onPress={onClose} compact />
        </View>
        <MapCredit />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.ink },
  overlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, justifyContent: "flex-end", padding: spacing.sm, gap: spacing.xs },
  card: { backgroundColor: theme.panel, borderRadius: radii.lg, borderWidth: 1, borderColor: theme.border, padding: spacing.md, gap: spacing.sm },
  title: { fontSize: fontSizes.title, fontWeight: fontWeights.bold, color: theme.text },
  kinds: { flexDirection: "row", gap: spacing.sm },
  kind: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.sm, padding: spacing.sm, borderRadius: radii.md, backgroundColor: theme.raised, borderWidth: 2, borderColor: "transparent" },
  kindOn: { borderColor: theme.accent },
  kindText: { flex: 1, fontSize: fontSizes.body, fontWeight: fontWeights.semibold, color: theme.text },
  hint: { fontSize: fontSizes.small + 1, color: theme.muted },
  warn: { fontSize: fontSizes.body, color: theme.red },
  spot: { width: 22, height: 22, borderRadius: 11, backgroundColor: theme.amber, borderWidth: 3, borderColor: theme.ink },
});
