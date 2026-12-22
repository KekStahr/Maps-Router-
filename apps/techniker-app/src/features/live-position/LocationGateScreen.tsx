import { Linking } from "react-native";
import { LoadingScreen } from "../loading/LoadingScreen";
import { MessageScreen } from "../../ui/MessageScreen";
import type { LocationGate } from "./useLocationGate";

interface Props {
  readonly gate: Exclude<LocationGate, "ok">;
  readonly onRequest: () => void;
}

/** Erklärt in einfachen Worten, was geteilt wird, bevor das System nach der Erlaubnis fragt. */
export function LocationGateScreen({ gate, onRequest }: Props) {
  if (gate === "checking") return <LoadingScreen />;
  if (gate === "denied") {
    return (
      <MessageScreen
        title="Standort ist aus"
        text="Ohne deinen Standort kann das Navi dir den Weg nicht zeigen. Bitte schalte ihn in den Einstellungen ein: Standort, dann „Immer“ oder „Beim Verwenden der App“."
        buttons={[{ label: "Einstellungen öffnen", onPress: () => void Linking.openSettings() }]}
      />
    );
  }
  return (
    <MessageScreen
      title="Dein Standort"
      text={
        "Das Navi braucht deinen Standort, um dir den Weg zu zeigen.\n\n" +
        "Das Büro sieht dein Auto auf der Karte, aber nur, solange deine Tour läuft: vom ersten „Losfahren“ bis zum Feierabend. " +
        "Nach „Nach Hause“ ist deine Position aus.\n\n" +
        "Es wird kein Verlauf gespeichert, nur der aktuelle Punkt.\n\n" +
        "Bitte wähle gleich „Immer erlauben“, damit das auch klappt, wenn die App im Hintergrund ist."
      }
      buttons={[{ label: "Weiter", onPress: onRequest }]}
    />
  );
}
