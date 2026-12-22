import type { TourRow } from "@maps/backend-client";
import type { GpsFix } from "@maps/domain";
import type { ReactNode } from "react";
import { DayEndChoiceCard } from "../day-end/DayEndChoiceCard";
import { DayEndNavigation } from "../day-end/DayEndNavigation";
import type { Colleague } from "../colleagues/livePositionRows";
import { NavigationScreen } from "../navigation/NavigationScreen";
import { EmptyCard } from "../stops/EmptyCard";
import { HomeScreen } from "../stops/HomeScreen";
import { NextStopCard } from "../stops/NextStopCard";
import { finishStop, startStop } from "../stops/stopActions";
import type { Screen } from "./decideScreen";

export interface TourScreensProps {
  readonly screen: Screen;
  readonly tour: TourRow;
  readonly home: { lat: number; lng: number } | null;
  readonly fix: GpsFix | null;
  readonly lost: boolean;
  readonly colleagues: readonly Colleague[];
  readonly officePhone: string | null;
  readonly statusSlot: ReactNode;
  readonly reload: () => Promise<void>;
  readonly markHomeReached: () => Promise<void>;
  readonly onAddAddress: () => void;
  readonly onShowNotice: () => void;
  readonly onShowSettings: () => void;
  readonly onSignOut: () => void;
}

/** Wählt den Bildschirm passend zur Entscheidung aus `decideScreen`. */
export function TourScreens(p: TourScreensProps) {
  const { screen, tour } = p;
  const common = {
    fix: p.fix,
    lost: p.lost,
    colleagues: p.colleagues,
    officePhone: p.officePhone,
    statusSlot: p.statusSlot,
    onAddAddress: p.onAddAddress,
  };

  if (screen.kind === "navigate-stop") {
    return (
      <NavigationScreen
        {...common}
        kind="stop"
        tourId={tour.id}
        waypoints={screen.remaining.map((s) => s.position)}
        stops={screen.remaining}
        onComplete={async (note) => {
          await finishStop(screen.stop.id, note);
          await p.reload();
        }}
      />
    );
  }
  if (screen.kind === "day-end-navigate") {
    return (
      <DayEndNavigation
        {...common}
        where={screen.where}
        tourId={tour.id}
        home={p.home}
        onHomeReached={p.markHomeReached}
        onBranchReached={p.reload}
      />
    );
  }

  const lastStop = tour.stops.at(-1);
  const from = p.fix ?? (lastStop ? { lat: lastStop.lat, lng: lastStop.lng } : { lat: tour.start_lat, lng: tour.start_lng });
  return (
    <HomeScreen
      fix={p.fix}
      colleagues={p.colleagues}
      target={screen.kind === "next-stop" ? screen.stop.position : undefined}
      statusSlot={p.statusSlot}
      onShowNotice={p.onShowNotice}
      onShowSettings={p.onShowSettings}
    >
      {screen.kind === "next-stop" ? (
        <NextStopCard
          stop={screen.stop}
          officePhone={p.officePhone}
          onAddAddress={p.onAddAddress}
          onStart={async (stop) => {
            await startStop(stop.id);
            await p.reload();
          }}
        />
      ) : screen.kind === "day-end-choice" ? (
        <DayEndChoiceCard tourId={tour.id} from={from} onSaved={p.reload} />
      ) : (
        <EmptyCard kind={screen.kind} canAdd onAddAddress={p.onAddAddress} onSignOut={p.onSignOut} />
      )}
    </HomeScreen>
  );
}
