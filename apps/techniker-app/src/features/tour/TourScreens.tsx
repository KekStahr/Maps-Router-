import type { TourRow } from "@maps/backend-client";
import type { GpsFix } from "@maps/domain";
import type { ReactNode } from "react";
import { DayEndChoiceCard } from "../day-end/DayEndChoiceCard";
import { DayEndNavigation } from "../day-end/DayEndNavigation";
import type { Colleague } from "../colleagues/livePositionRows";
import { DayPlanCarousel } from "../day-plan/DayPlanCarousel";
import { DayPlanOverlays } from "../day-plan/DayPlanOverlays";
import { StopMenuButton } from "../day-plan/StopMenuButton";
import { useDayPlan } from "../day-plan/useDayPlan";
import { NavigationScreen } from "../navigation/NavigationScreen";
import { EmptyCard } from "../stops/EmptyCard";
import { HomeScreen } from "../stops/HomeScreen";
import { NextStopCard } from "../stops/NextStopCard";
import { finishStop } from "../stops/stopActions";
import type { Screen } from "./decideScreen";
import type { AppStop } from "./toStops";
import type { CompanyRules } from "./useCompanyRules";

export interface TourScreensProps {
  readonly screen: Screen;
  readonly tour: TourRow;
  /** Alle Stopps der Tour, sortiert. */
  readonly stops: readonly AppStop[];
  readonly rules: CompanyRules;
  readonly home: { lat: number; lng: number } | null;
  readonly fix: GpsFix | null;
  readonly lost: boolean;
  readonly colleagues: readonly Colleague[];
  readonly statusSlot: ReactNode;
  readonly reload: () => Promise<void>;
  readonly markHomeReached: () => Promise<void>;
  readonly onAddAddress: () => void;
  readonly onShowNotice: () => void;
  readonly onShowSettings: () => void;
  readonly onSignOut: () => void;
}

/** Wählt den Bildschirm passend zur Entscheidung aus `decideScreen`; darüber Rückfragen des Tagesplans. */
export function TourScreens(p: TourScreensProps) {
  const plan = useDayPlan(p.stops, p.rules, p.reload);
  return (
    <>
      {pickScreen(p, plan)}
      <DayPlanOverlays plan={plan} />
    </>
  );
}

function pickScreen(p: TourScreensProps, plan: ReturnType<typeof useDayPlan>) {
  const { screen, tour, rules } = p;
  const common = {
    fix: p.fix,
    lost: p.lost,
    colleagues: p.colleagues,
    officePhone: rules.centralPhone,
    statusSlot: p.statusSlot,
    onAddAddress: p.onAddAddress,
  };
  const carousel = (driving: boolean) => <DayPlanCarousel plan={plan} centralPhone={rules.centralPhone} withTargetButton={driving} />;

  if (screen.kind === "navigate-stop") {
    return (
      <NavigationScreen
        {...common}
        kind="stop"
        tourId={tour.id}
        waypoints={screen.remaining.map((s) => s.position)}
        stops={screen.remaining}
        carousel={carousel(true)}
        stopMenu={<StopMenuButton stop={screen.stop} centralPhone={rules.centralPhone} onUnreachable={plan.reportUnreachableStop} />}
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
  const withPlan = screen.kind === "next-stop" || screen.kind === "day-end-choice";
  // Das Panel folgt der Karte mit Fokus; beim Tagesende-Fokus bleibt der nächste Stopp stehen.
  const shown = plan.focused ?? (screen.kind === "next-stop" ? screen.stop : undefined);
  return (
    <HomeScreen
      fix={p.fix}
      colleagues={p.colleagues}
      target={shown?.position}
      statusSlot={p.statusSlot}
      onShowNotice={p.onShowNotice}
      onShowSettings={p.onShowSettings}
      above={withPlan && carousel(false)}
    >
      {withPlan && shown ? (
        <NextStopCard
          stop={shown}
          kicker={shown.id === plan.current ? undefined : "Ausgewählt"}
          officePhone={rules.centralPhone}
          onAddAddress={p.onAddAddress}
          onStart={plan.requestTarget}
        />
      ) : screen.kind === "day-end-choice" ? (
        <DayEndChoiceCard
          tourId={tour.id}
          from={from}
          preferred={plan.endFrom}
          branchId={rules.endBranch?.id}
          branchName={rules.endBranch?.name}
          onSaved={p.reload}
        />
      ) : (
        <EmptyCard kind={screen.kind === "next-stop" ? "empty" : screen.kind} canAdd onAddAddress={p.onAddAddress} onSignOut={p.onSignOut} />
      )}
    </HomeScreen>
  );
}
