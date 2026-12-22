import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { LoginScreen } from "./features/auth/LoginScreen";
import { decideAuthScreen } from "./features/auth/decideAuthScreen";
import { useAuth } from "./features/auth/useAuth";
import { LoadingScreen } from "./features/loading/LoadingScreen";
import { Main } from "./Main";
import { envProblem } from "./services/env";
import { MessageScreen } from "./ui/MessageScreen";

function Root() {
  const auth = useAuth();
  const screen = decideAuthScreen({
    sessionLoaded: auth.sessionLoaded,
    hasSession: auth.session !== null,
    profile: auth.profileState,
  });
  const signOut = () => void auth.signOut();
  const signOutButton = { label: "Abmelden", onPress: signOut, secondary: true };

  switch (screen) {
    case "checking":
      return <LoadingScreen />;
    case "login":
      return <LoginScreen />;
    case "no-company":
      return (
        <MessageScreen
          title="Noch kein Zugang"
          text="Dein Konto ist noch keiner Firma zugeordnet. Frag dein Büro."
          buttons={[signOutButton]}
        />
      );
    case "wrong-role":
      return (
        <MessageScreen
          title="Falsche App"
          text="Diese App ist für Techniker. Bitte nutze die Verwaltung im Browser."
          buttons={[signOutButton]}
        />
      );
    case "profile-error":
      return (
        <MessageScreen
          title="Keine Verbindung"
          text="Dein Konto konnte nicht geladen werden. Bitte prüfe das Internet."
          buttons={[{ label: "Nochmal versuchen", onPress: () => void auth.loadProfile() }, signOutButton]}
        />
      );
    case "ready":
      return auth.profile !== "loading" && auth.profile !== "error" && auth.profile !== "none" ? (
        <Main profile={auth.profile} onConfirmNotice={auth.confirmNotice} onSignOut={signOut} />
      ) : null;
  }
}

export function App() {
  if (envProblem) {
    return (
      <SafeAreaProvider>
        <MessageScreen title="Nicht eingerichtet" text={envProblem} />
      </SafeAreaProvider>
    );
  }
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Root />
    </SafeAreaProvider>
  );
}
