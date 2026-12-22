import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BigButton } from "../../ui/BigButton";
import { theme } from "../../ui/theme";
import { loadingLine, WAKE_HINT } from "./loadingLines";
import { BouncingVan } from "./BouncingVan";

interface Props {
  /** Fehlermeldung: dann statt der Sprüche anzeigen. */
  readonly error?: string | null;
  readonly onRetry?: (() => void) | undefined;
  readonly onCancel?: (() => void) | undefined;
}

/** Wird bei jeder Wartezeit gezeigt: Tour laden, Adresse hinzufügen, neue Route. */
export function LoadingScreen({ error, onRetry, onCancel }: Props) {
  const [elapsedMs, setElapsedMs] = useState(0);
  useEffect(() => {
    const startedAt = Date.now();
    const timer = setInterval(() => setElapsedMs(Date.now() - startedAt), 500);
    return () => clearInterval(timer);
  }, []);

  const line = loadingLine(elapsedMs);
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.body}>
        <BouncingVan />
        {error ? (
          <Text style={styles.text} accessibilityRole="alert">
            {error}
          </Text>
        ) : (
          <>
            <Text style={styles.text} accessibilityLiveRegion="polite">
              {line.text}
            </Text>
            {line.showWakeHint && <Text style={styles.hint}>{WAKE_HINT}</Text>}
          </>
        )}
      </View>
      <View style={styles.buttons}>
        {error && onRetry && <BigButton label="Nochmal versuchen" onPress={onRetry} />}
        {onCancel && <BigButton label="Abbrechen" onPress={onCancel} variant="secondary" />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.ink, padding: spacing.lg },
  body: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.lg },
  text: { fontSize: fontSizes.title, fontWeight: fontWeights.semibold, color: theme.text, textAlign: "center" },
  hint: { fontSize: fontSizes.body, color: theme.muted, textAlign: "center" },
  buttons: { gap: spacing.md },
});
