import { isTracking, tourPhase } from "@maps/tour-lifecycle";
import { useMemo, useState } from "react";
import { useColleagues } from "../colleagues/useColleagues";
import { LoadingScreen } from "../loading/LoadingScreen";
import { PositionIndicator } from "../live-position/PositionIndicator";
import { useGpsFix } from "../live-position/useGpsFix";
import { useLiveSharing } from "../live-position/useLiveSharing";
import { PauseControl } from "../pause/PauseControl";
import { usePause } from "../pause/usePause";
import { SettingsScreen } from "../settings/SettingsScreen";
import { AddAddressScreen } from "../stops/AddAddressScreen";
import { EmptyCard } from "../stops/EmptyCard";
import { HomeScreen } from "../stops/HomeScreen";
import { decideScreen } from "./decideScreen";
import { toStops } from "./toStops";
import { TourScreens } from "./TourScreens";
import { useHomeReached } from "./useHomeReached";
import { useCompanyRules } from "./useCompanyRules";
import { useTour } from "./useTour";

interface Props {
  readonly userId: string;
  readonly home: { lat: number; lng: number } | null;
  readonly onShowNotice: () => void;
  readonly onSignOut: () => void;
}

/** Alles, was nach Anmeldung und Standort-Erlaubnis läuft: GPS, Tour, Senden, Kollegen, Bildschirmwahl. */
export function Session({ userId, home: initialHome, onShowNotice, onSignOut }: Props) {
  const [home, setHome] = useState(initialHome);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { fix, lost } = useGpsFix();
  const { tour, loaded, error, reload, retry } = useTour();
  const stops = useMemo(() => (tour ? toStops(tour.stops) : []), [tour]);
  const phase = tourPhase(tour ?? undefined);
  const tracking = isTracking(phase);
  const pause = usePause(userId, phase);
  useLiveSharing(tracking && !pause.paused, fix);
  const colleagues = useColleagues(userId);
  const rules = useCompanyRules(userId);
  const homeReached = useHomeReached(tour?.id);
  const [adding, setAdding] = useState(false);

  if (settingsOpen) {
    return <SettingsScreen userId={userId} onClose={() => setSettingsOpen(false)} onHomeChanged={setHome} onSignOut={onSignOut} />;
  }
  if (!loaded) return <LoadingScreen error={error} onRetry={retry} />;

  const statusSlot = (
    <>
      <PositionIndicator />
      <PauseControl tracking={tracking} paused={pause.paused} onPause={pause.pause} onResume={pause.resume} />
    </>
  );
  if (!tour) {
    return (
      <HomeScreen fix={fix} colleagues={colleagues} statusSlot={statusSlot} onShowNotice={onShowNotice} onShowSettings={() => setSettingsOpen(true)}>
        <EmptyCard kind="empty" canAdd={false} onAddAddress={() => undefined} onSignOut={onSignOut} />
      </HomeScreen>
    );
  }
  if (adding) {
    const start = fix ?? { lat: tour.start_lat, lng: tour.start_lng };
    return <AddAddressScreen start={start} onClose={() => setAdding(false)} onDone={reload} />;
  }
  return (
    <TourScreens
      screen={decideScreen(phase, stops, homeReached.reached)}
      tour={tour}
      home={home}
      fix={fix}
      lost={lost}
      colleagues={colleagues}
      stops={stops}
      rules={rules}
      statusSlot={statusSlot}
      reload={reload}
      markHomeReached={homeReached.markReached}
      onAddAddress={() => setAdding(true)}
      onShowNotice={onShowNotice}
      onShowSettings={() => setSettingsOpen(true)}
      onSignOut={onSignOut}
    />
  );
}
