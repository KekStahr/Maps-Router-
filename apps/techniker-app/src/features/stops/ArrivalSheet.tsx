import { fontSizes, fontWeights, minTouchTarget, radii, spacing } from "@maps/design-tokens";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BigButton } from "../../ui/BigButton";
import { PhoneIcon } from "../../ui/PhoneIcon";
import { panel, tabular, theme } from "../../ui/theme";
import type { AppStop } from "../tour/toStops";
import { arrivalRows } from "./arrivalRows";

interface Props {
  readonly stop: AppStop;
  readonly busy: boolean;
  readonly error: string | null;
  readonly onFinish: (note: string) => void;
  readonly onClose: () => void;
  /** Neben dem Namen, z. B. der ⋯-Knopf. */
  readonly menu?: ReactNode;
  /** Weitere Schnellaktionen unten (Büro anrufen, Adresse hinzufügen). */
  readonly children?: ReactNode;
}

const HEIGHT_GUESS = 700;

/** Fährt bei "Angekommen" von unten herein: Name, Adresse, Telefon (Tipp = anrufen), Etage und Info vom Büro; darunter Notiz und "Erledigt". */
export function ArrivalSheet({ stop, busy, error, onFinish, onClose, menu, children }: Props) {
  const slide = useRef(new Animated.Value(HEIGHT_GUESS)).current;
  const [note, setNote] = useState("");
  useEffect(() => {
    Animated.timing(slide, { toValue: 0, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [slide]);

  return (
    <Animated.View style={[styles.sheet, { transform: [{ translateY: slide }] }]} accessibilityViewIsModal>
      <SafeAreaView edges={["bottom"]}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <View style={styles.grip} />
          {arrivalRows(stop).map((row) => {
            switch (row.kind) {
              case "name":
                return (
                  <View key="name" style={styles.nameRow}>
                    <Text style={styles.name} accessibilityRole="header">
                      {row.text}
                    </Text>
                    {menu}
                  </View>
                );
              case "address":
                return (
                  <Text key="address" style={styles.address}>
                    {row.text}
                  </Text>
                );
              case "phone":
                return (
                  <Pressable
                    key="phone"
                    accessibilityRole="link"
                    accessibilityLabel={`Anrufen: ${row.text}`}
                    onPress={() => void Linking.openURL(row.url)}
                    style={styles.phone}
                  >
                    <PhoneIcon color={theme.onAccent} />
                    <View style={styles.phoneText}>
                      <Text style={styles.phoneHint}>Anrufen</Text>
                      <Text style={[styles.phoneNumber, tabular]}>{row.text}</Text>
                    </View>
                  </Pressable>
                );
              case "floor":
                return (
                  <View key="floor" style={styles.fact}>
                    <Text style={styles.factLabel}>Etage</Text>
                    <Text style={styles.factValue}>{row.text}</Text>
                  </View>
                );
              case "info":
                return (
                  <View key="info" style={styles.info}>
                    <Text style={styles.infoLabel}>Info</Text>
                    <Text style={styles.infoText}>{row.text}</Text>
                  </View>
                );
            }
          })}
          <TextInput
            style={styles.input}
            value={note}
            onChangeText={setNote}
            placeholder="Notiz (freiwillig), z. B. Kunde nicht da"
            placeholderTextColor={theme.muted}
            accessibilityLabel="Notiz, freiwillig"
            maxLength={500}
          />
          <BigButton label="Erledigt" variant="success" busy={busy} onPress={() => onFinish(note)} />
          {error && (
            <Text style={styles.error} accessibilityRole="alert">
              {error} Tippe nochmal auf den Knopf.
            </Text>
          )}
          {children}
          <BigButton label="Zurück zur Karte" variant="secondary" compact onPress={onClose} />
        </ScrollView>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: { ...panel, position: "absolute", left: spacing.sm, right: spacing.sm, bottom: 0, maxHeight: "85%", backgroundColor: "rgba(14,26,43,0.97)", borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  content: { gap: spacing.sm },
  grip: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: theme.border, marginBottom: spacing.xs },
  nameRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  name: { flex: 1, fontSize: fontSizes.title + 6, fontWeight: fontWeights.bold, color: theme.text },
  address: { fontSize: fontSizes.body + 1, color: theme.muted },
  phone: { flexDirection: "row", alignItems: "center", gap: spacing.md, minHeight: minTouchTarget + 8, paddingHorizontal: spacing.md, borderRadius: radii.md, backgroundColor: theme.accent },
  phoneText: { flex: 1 },
  phoneHint: { fontSize: fontSizes.small, fontWeight: fontWeights.semibold, color: theme.onAccent },
  phoneNumber: { fontSize: fontSizes.title, fontWeight: fontWeights.bold, color: theme.onAccent },
  fact: { flexDirection: "row", alignItems: "baseline", gap: spacing.sm },
  factLabel: { fontSize: fontSizes.body, color: theme.muted },
  factValue: { fontSize: fontSizes.title, fontWeight: fontWeights.bold, color: theme.text },
  info: { gap: spacing.xs, padding: spacing.md, borderRadius: radii.md, backgroundColor: theme.raised, borderLeftWidth: 4, borderLeftColor: theme.amber },
  infoLabel: { fontSize: fontSizes.small, fontWeight: fontWeights.bold, color: theme.amber },
  infoText: { fontSize: fontSizes.body + 1, color: theme.text },
  input: { minHeight: minTouchTarget, backgroundColor: theme.raised, borderWidth: 1, borderColor: theme.border, borderRadius: radii.md, paddingHorizontal: spacing.md, fontSize: fontSizes.body, color: theme.text },
  error: { fontSize: fontSizes.body, color: theme.red, fontWeight: fontWeights.semibold },
});
