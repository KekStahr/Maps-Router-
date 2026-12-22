import { fontSizes, fontWeights, minTouchTarget, radii, spacing } from "@maps/design-tokens";
import { useCallback, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../../services/supabase";
import { BigButton } from "../../ui/BigButton";
import { theme } from "../../ui/theme";
import { useAction } from "../../ui/useAction";

class LoginRefused extends Error {}

export function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const signIn = useCallback(async () => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new LoginRefused(error.message);
  }, [email, password]);
  const action = useAction(signIn);

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.body}>
        <Text accessibilityRole="header" style={styles.title}>
          Techniker-Navi
        </Text>
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="E-Mail"
            placeholderTextColor={theme.muted}
            accessibilityLabel="E-Mail"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="username"
          />
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Passwort"
            placeholderTextColor={theme.muted}
            accessibilityLabel="Passwort"
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            onSubmitEditing={() => void action.run()}
          />
          {action.error && (
            <Text style={styles.error} accessibilityRole="alert">
              E-Mail oder Passwort stimmt nicht. Bitte nochmal versuchen.
            </Text>
          )}
        </View>
        <BigButton label="Anmelden" onPress={() => void action.run()} busy={action.busy} disabled={!email || !password} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.ink, padding: spacing.lg },
  body: { flex: 1, justifyContent: "center", gap: spacing.lg },
  title: { fontSize: fontSizes.title + 10, fontWeight: fontWeights.bold, color: theme.text },
  form: { gap: spacing.md },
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
  error: { fontSize: fontSizes.body, color: theme.red, fontWeight: fontWeights.semibold },
});
