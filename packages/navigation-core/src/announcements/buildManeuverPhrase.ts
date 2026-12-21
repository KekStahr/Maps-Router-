import type { Maneuver, ManeuverKind } from "@maps/domain";
import type { AnnouncementTrigger } from "./announcementState";
import { formatDistanceGerman } from "./formatDistanceGerman";

const ACTION: Record<Exclude<ManeuverKind, "ziel" | "kreisverkehr">, string> = {
  start: "der Route folgen",
  geradeaus: "geradeaus weiterfahren",
  "leicht-rechts": "leicht rechts halten",
  rechts: "rechts abbiegen",
  "scharf-rechts": "scharf rechts abbiegen",
  "leicht-links": "leicht links halten",
  links: "links abbiegen",
  "scharf-links": "scharf links abbiegen",
  wenden: "wenden",
  auffahrt: "auf die Auffahrt fahren",
  ausfahrt: "die Ausfahrt nehmen",
  "kreisverkehr-verlassen": "den Kreisverkehr verlassen",
  "spur-halten-rechts": "rechts halten",
  "spur-halten-links": "links halten",
  einfaedeln: "einfädeln",
  faehre: "die Fähre nehmen",
};

function roundaboutAction(exit: number | undefined): string {
  return exit ? `im Kreisverkehr die ${exit}. Ausfahrt nehmen` : "in den Kreisverkehr einfahren";
}

function actionFor(maneuver: Maneuver): string {
  if (maneuver.kind === "kreisverkehr") return roundaboutAction(maneuver.roundaboutExit);
  if (maneuver.kind === "ziel") return "haben Sie Ihr Ziel erreicht";
  return ACTION[maneuver.kind];
}

/**
 * Deutscher Ansagetext für ein Manöver.
 * - "prepare" und "distance": "In 300 Metern rechts abbiegen"
 * - "now": "Jetzt rechts abbiegen" (beim Ziel: "Sie haben Ihr Ziel erreicht")
 */
export function buildManeuverPhrase(
  maneuver: Maneuver,
  trigger: AnnouncementTrigger,
  distanceM: number,
): string {
  const action = actionFor(maneuver);
  if (maneuver.kind === "ziel") {
    return trigger === "now"
      ? "Sie haben Ihr Ziel erreicht"
      : `In ${formatDistanceGerman(distanceM)} ${action}`;
  }
  return trigger === "now" ? `Jetzt ${action}` : `In ${formatDistanceGerman(distanceM)} ${action}`;
}
