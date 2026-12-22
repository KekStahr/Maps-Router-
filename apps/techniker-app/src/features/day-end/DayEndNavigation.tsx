import type { LatLng } from "@maps/domain";
import { useEffect } from "react";
import { MessageScreen } from "../../ui/MessageScreen";
import { LoadingScreen } from "../loading/LoadingScreen";
import { NavigationScreen, type NavCommon } from "../navigation/NavigationScreen";
import { clearBranchTarget, markBranchArrived, saveBranchTarget } from "./branchArrival";
import { useDayEndTarget } from "./useDayEndTarget";

interface Props extends NavCommon {
  readonly where: "home" | "branch";
  readonly tourId: string;
  readonly home: LatLng | null;
  /** Nach "Zuhause angekommen" (bleibt nur auf dem Handy). */
  readonly onHomeReached: () => Promise<void>;
  readonly onBranchReached: () => Promise<void>;
}

/** Heimweg (Position aus, nur auf dem Handy) oder Weg zur Filiale (Position an bis zur Ankunft). */
export function DayEndNavigation({ where, tourId, home, onHomeReached, onBranchReached, ...common }: Props) {
  const { state, retry } = useDayEndTarget(tourId, where, home);
  const target = state.status === "ready" ? state.target.position : undefined;

  // Die Hintergrundaufgabe meldet die Ankunft an der Filiale auch bei geschlossener App.
  useEffect(() => {
    if (where !== "branch" || !target) return;
    void saveBranchTarget({ tourId, ...target });
    return () => void clearBranchTarget();
  }, [where, tourId, target]);

  if (state.status === "loading") return <LoadingScreen />;
  if (state.status === "error") return <LoadingScreen error={state.message} onRetry={retry} />;
  if (state.status === "missing") {
    return where === "home" ? (
      <MessageScreen
        title="Heimadresse fehlt"
        text="Das Büro muss deine Heimadresse noch eintragen. Deine Wahl „Nach Hause“ ist gespeichert."
        buttons={[{ label: "Fertig", onPress: () => void onHomeReached() }]}
      />
    ) : (
      <MessageScreen title="Filiale unbekannt" text="Die Filiale konnte nicht geladen werden. Bitte frag dein Büro." buttons={[{ label: "Nochmal versuchen", onPress: retry }]} />
    );
  }
  return (
    <NavigationScreen
      {...common}
      kind={where}
      tourId={tourId}
      waypoints={[state.target.position]}
      stops={[]}
      {...(where === "home" && { info: "Deine Position ist aus. Das Büro sieht deinen Heimweg nicht." })}
      onComplete={() => (where === "home" ? onHomeReached() : markBranchArrived(tourId).then(onBranchReached))}
    />
  );
}
