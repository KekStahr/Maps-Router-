import { fontSizes, fontWeights, minTouchTarget, radii, spacing } from "@maps/design-tokens";
import type { AddressSuggestion, LatLng } from "@maps/domain";
import { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { newUuid } from "../../services/uuid";
import { BigButton } from "../../ui/BigButton";
import { theme } from "../../ui/theme";
import { errorText } from "../../ui/errorText";
import { LoadingScreen } from "../loading/LoadingScreen";
import { runAddFlow } from "./runAddFlow";
import { useAddressSuggestions } from "./useAddressSuggestions";

interface Props {
  /** Von hier aus wird die Reihenfolge berechnet. */
  readonly start: LatLng;
  readonly onClose: () => void;
  /** Nach dem Speichern: Tour neu laden. */
  readonly onDone: () => Promise<void>;
}

type Work = { readonly id: string; readonly address: AddressSuggestion; readonly error: string | null };

/** Adresse eintippen, Vorschlag antippen. Danach Ladebildschirm, bis die neue Reihenfolge gespeichert ist. */
export function AddAddressScreen({ start, onClose, onDone }: Props) {
  const [query, setQuery] = useState("");
  const [work, setWork] = useState<Work | null>(null);
  const { suggestions, error } = useAddressSuggestions(query, start);
  const running = useRef(false);

  const run = async (current: Work) => {
    if (running.current) return;
    running.current = true;
    setWork({ ...current, error: null });
    try {
      await runAddFlow(current.id, current.address, start);
      await onDone();
      onClose();
    } catch (e) {
      setWork({ ...current, error: errorText(e) });
    } finally {
      running.current = false;
    }
  };

  if (work) {
    return <LoadingScreen error={work.error} onRetry={() => void run(work)} onCancel={work.error ? onClose : undefined} />;
  }
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title} accessibilityRole="header">
        Adresse hinzufügen
      </Text>
      <TextInput
        style={styles.input}
        value={query}
        onChangeText={setQuery}
        placeholder="Straße, Hausnummer, Ort"
        placeholderTextColor={theme.muted}
        accessibilityLabel="Adresse"
        autoFocus
        autoCorrect={false}
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <ScrollView keyboardShouldPersistTaps="handled" style={styles.list}>
        {suggestions.map((s) => (
          <Pressable
            key={`${s.label}-${s.position.lat}-${s.position.lng}`}
            accessibilityRole="button"
            onPress={() => void run({ id: newUuid(), address: s, error: null })}
            style={styles.row}
          >
            <Text style={styles.rowText}>{s.label}</Text>
          </Pressable>
        ))}
        {suggestions.length > 0 && <Text style={styles.credit}>Powered by Geoapify</Text>}
      </ScrollView>
      <View>
        <BigButton label="Zurück" onPress={onClose} variant="secondary" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.ink, padding: spacing.md, gap: spacing.md },
  title: { fontSize: fontSizes.title + 4, fontWeight: fontWeights.bold, color: theme.text },
  input: {
    minHeight: minTouchTarget,
    backgroundColor: theme.raised,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    fontSize: fontSizes.body + 1,
    color: theme.text,
  },
  list: { flex: 1 },
  row: { minHeight: minTouchTarget, justifyContent: "center", paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border },
  rowText: { fontSize: fontSizes.body + 1, color: theme.text },
  error: { fontSize: fontSizes.body, color: theme.red },
  credit: { fontSize: fontSizes.small, color: theme.muted, paddingVertical: spacing.sm },
});
