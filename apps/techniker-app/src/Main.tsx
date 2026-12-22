import { useState } from "react";
import type { Profile } from "./features/auth/useAuth";
import { decideStartGate } from "./features/live-position/decideStartGate";
import { LocationGateScreen } from "./features/live-position/LocationGateScreen";
import { LocationNoticeScreen } from "./features/live-position/LocationNoticeScreen";
import { useLocationGate } from "./features/live-position/useLocationGate";
import { Session } from "./features/tour/Session";

interface Props {
  readonly profile: Profile;
  readonly onConfirmNotice: () => Promise<void>;
  readonly onSignOut: () => void;
}

/** Reihenfolge vor der Tour: Hinweis zum Standort, dann die Standort-Abfrage des Systems, dann die App. */
export function Main({ profile, onConfirmNotice, onSignOut }: Props) {
  const { gate, request } = useLocationGate();
  const [viewingNotice, setViewingNotice] = useState(false);
  const start = decideStartGate(profile.locationNoticeAt, gate);

  if (start === "notice") return <LocationNoticeScreen onConfirm={onConfirmNotice} />;
  if (viewingNotice) return <LocationNoticeScreen onClose={() => setViewingNotice(false)} />;
  if (start !== "ok") return <LocationGateScreen gate={start} onRequest={() => void request()} />;
  return <Session userId={profile.id} home={profile.home} onShowNotice={() => setViewingNotice(true)} onSignOut={onSignOut} />;
}
