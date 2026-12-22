import { fontSizes, minTouchTarget, radii, spacing } from "@maps/design-tokens";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput } from "react-native";
import type { AddressSuggestion } from "@maps/domain";
import { errorText } from "../../ui/errorText";
import { theme } from "../../ui/theme";
import { useAddressSuggestions } from "../stops/useAddressSuggestions";
import { saveHome } from "./saveSettings";
import { SettingsSection, settingsText } from "./SettingsSection";

interface Props {
  readonly userId: string;
  readonly address: string | null;
  readonly onSaved: (address: AddressSuggestion) => void;
}

/** Heimadresse suchen und speichern. */
export function HomeAddressSection({ userId, address, onSaved }: Props) {
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState(address);
  const [error, setError] = useState<string | null>(null);
  const { suggestions, error: searchError } = useAddressSuggestions(query, undefined);

  const choose = async (s: AddressSuggestion) => {
    try {
      await saveHome(userId, s);
      setSaved(s.label);
      setQuery("");
      setError(null);
      onSaved(s);
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <SettingsSection title="Zuhause">
      <Text style={settingsText.body}>{saved ?? "Noch keine Adresse eingetragen."}</Text>
      <TextInput
        style={styles.input}
        value={query}
        onChangeText={setQuery}
        placeholder="Neue Adresse suchen"
        placeholderTextColor={theme.muted}
        accessibilityLabel="Heimadresse suchen"
        autoCorrect={false}
      />
      {suggestions.map((s) => (
        <Pressable
          key={`${s.label}-${s.position.lat}-${s.position.lng}`}
          accessibilityRole="button"
          onPress={() => void choose(s)}
          style={styles.row}
        >
          <Text style={settingsText.body}>{s.label}</Text>
        </Pressable>
      ))}
      {(error ?? searchError) && <Text style={settingsText.error}>{error ?? searchError}</Text>}
      <Text style={settingsText.muted}>Nur du und das Büro sehen diese Adresse.</Text>
    </SettingsSection>
  );
}

const styles = StyleSheet.create({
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
  row: { minHeight: minTouchTarget, justifyContent: "center", paddingVertical: spacing.xs, borderBottomWidth: 1, borderBottomColor: theme.border },
});
