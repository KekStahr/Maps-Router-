import { fontSizes, fontWeights, minTouchTarget, radii, spacing } from "@maps/design-tokens";
import { useState, type ReactNode } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { BigButton } from "../../ui/BigButton";
import { PANEL_MAX_WIDTH, panel, tabular, theme } from "../../ui/theme";

interface Props {
  readonly lost: boolean;
  readonly arrival: string;
  readonly remaining: string;
  readonly distance: string;
  /** Hinweis über dem Rest, z. B. "Deine Position ist aus." */
  readonly info?: string | undefined;
  /** Kurzer Hinweis, z. B. wenn die Neuberechnung nicht klappte. */
  readonly notice?: string | null;
  readonly near: boolean;
  readonly doneLabel: string;
  readonly manualLabel: string;
  /** Mit freiwilliger Notiz (nur bei Kunden). */
  readonly withNote: boolean;
  readonly busy: boolean;
  readonly error: string | null;
  readonly onDone: (note: string) => void;
  /** Ganz oben im Panel: Kunde, Termin, Gerät. */
  readonly top?: ReactNode;
  readonly children?: ReactNode;
}

/** Unten: Ankunftszeit groß, Restzeit und Kilometer klein, ein Knopf zum Abschließen. */
export function TripPanel(p: Props) {
  const [note, setNote] = useState("");
  return (
    <View style={styles.panel}>
      {p.top}
      {p.info && <Text style={styles.info}>{p.info}</Text>}
      {p.lost ? (
        <Text style={styles.lost} accessibilityRole="alert">
          Kein GPS-Signal. Ich suche es noch.
        </Text>
      ) : (
        <View style={styles.row} accessible accessibilityLabel={`Ankunft ${p.arrival}, noch ${p.remaining}, ${p.distance}`}>
          <View>
            <Text style={styles.hint}>Ankunft</Text>
            <Text style={[styles.arrival, tabular]} maxFontSizeMultiplier={1.3}>
              {p.arrival}
            </Text>
          </View>
          <Text style={[styles.small, tabular]}>
            {p.remaining} · {p.distance}
          </Text>
        </View>
      )}
      {p.notice && <Text style={styles.notice}>{p.notice}</Text>}
      {p.withNote && p.near && (
        <TextInput
          style={styles.input}
          value={note}
          onChangeText={setNote}
          placeholder="Notiz (freiwillig), z. B. Kunde nicht da"
          placeholderTextColor={theme.muted}
          accessibilityLabel="Notiz, freiwillig"
          maxLength={500}
        />
      )}
      <BigButton
        label={p.near ? p.doneLabel : p.manualLabel}
        variant={p.near ? "success" : "secondary"}
        compact={!p.near}
        busy={p.busy}
        onPress={() => p.onDone(note)}
      />
      {p.error && (
        <Text style={styles.error} accessibilityRole="alert">
          {p.error} Tippe nochmal auf den Knopf.
        </Text>
      )}
      {p.children}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { ...panel, gap: spacing.sm, width: "100%", maxWidth: PANEL_MAX_WIDTH, alignSelf: "center" },
  row: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: spacing.md },
  hint: { fontSize: fontSizes.small, color: theme.muted },
  arrival: { fontSize: fontSizes.arrival + 8, fontWeight: fontWeights.bold, color: theme.text, lineHeight: 46 },
  small: { fontSize: fontSizes.body + 1, color: theme.muted, paddingBottom: spacing.xs },
  lost: { fontSize: fontSizes.title, fontWeight: fontWeights.semibold, color: theme.amber },
  info: { fontSize: fontSizes.body, fontWeight: fontWeights.semibold, color: theme.amber },
  notice: { fontSize: fontSizes.body, color: theme.muted },
  error: { fontSize: fontSizes.body, color: theme.red, fontWeight: fontWeights.semibold },
  input: {
    minHeight: minTouchTarget,
    backgroundColor: theme.raised,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    fontSize: fontSizes.body,
    color: theme.text,
  },
});
