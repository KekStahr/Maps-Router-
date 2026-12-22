import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import type { GpsFix, LatLng } from "@maps/domain";
import { useKeepAwake } from "expo-keep-awake";
import { distanceMeters } from "@maps/navigation-core";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MapCredit } from "../../map/MapCredit";
import { NavMap } from "../../map/NavMap";
import { theme } from "../../ui/theme";
import { useAction } from "../../ui/useAction";
import type { Colleague } from "../colleagues/livePositionRows";
import { LoadingScreen } from "../loading/LoadingScreen";
import { SpeedCameraBanner } from "../speed-cameras/SpeedCameraBanner";
import { useSpeedCameraWarning } from "../speed-cameras/useSpeedCameraWarning";
import { ArrivalSheet } from "../stops/ArrivalSheet";
import { QuickActions } from "../stops/QuickActions";
import { markStopArrived } from "../stops/stopActions";
import { StopFacts } from "../stops/StopFacts";
import { cleanNote } from "../stops/text";
import type { AppStop } from "../tour/toStops";
import { nextFocus } from "./arrivalFocus";
import { BRANCH_RADIUS_M, DONE_RADIUS_M, isWithin } from "./arrival";
import { Banner } from "./Banner";
import { remainingShape } from "./cutShape";
import { formatArrival, formatDistance, formatRemainingTime } from "./formatTrip";
import { SpeedBadge } from "./SpeedBadge";
import { TripPanel } from "./TripPanel";
import { useArrivalMark } from "./useArrivalMark";
import { useEtaReporting } from "./useEtaReporting";
import { useGuidance } from "./useGuidance";
import { useRoute } from "./useRoute";

export type NavigationKind = "stop" | "home" | "branch";

const TEXTS: Record<NavigationKind, { done: string; manual: string }> = {
  stop: { done: "Angekommen", manual: "Bin angekommen" },
  home: { done: "Angekommen", manual: "Bin zuhause" },
  branch: { done: "Bin an der Filiale", manual: "Bin an der Filiale" },
};

interface Props {
  readonly kind: NavigationKind;
  readonly tourId: string;
  /** Ziele in Reihenfolge, das erste ist das aktuelle. */
  readonly waypoints: readonly LatLng[];
  /** Offene Stopps (aktueller zuerst) für die Ankunftszeiten ans Büro; nur bei `kind="stop"`. */
  readonly stops: readonly AppStop[];
  readonly fix: GpsFix | null;
  readonly lost: boolean;
  readonly colleagues: readonly Colleague[];
  readonly officePhone: string | null;
  readonly info?: string;
  /** Oben unter dem Banner, z. B. Positions-Anzeige und Pause. */
  readonly statusSlot: ReactNode;
  readonly onAddAddress: () => void;
  readonly onComplete: (note: string | undefined) => Promise<void>;
  /** Tagesplan über dem Panel (nur bei Kunden); ersetzt dort Name und Termin. */
  readonly carousel?: ReactNode;
  /** ⋯-Knopf im Ankunftsfenster. */
  readonly stopMenu?: ReactNode;
}

/** Das, was jede Navigation (zum Kunden, nach Hause, zur Filiale) gleich braucht. */
export type NavCommon = Pick<Props, "fix" | "lost" | "colleagues" | "officePhone" | "statusSlot" | "onAddAddress">;

export function NavigationScreen(p: Props) {
  useKeepAwake();
  const target = p.waypoints[0];
  const current = p.kind === "stop" ? p.stops[0] : undefined;
  const nav = useRoute(p.waypoints, p.fix);
  const step = useGuidance(nav.route, nav.version, p.fix, p.lost, nav.reroute);
  useEtaReporting(p.tourId, p.stops.map((s) => s.id), nav.route, step, p.kind === "stop");
  useArrivalMark(current, p.fix);
  const done = useAction(p.onComplete);
  const { ahead: cameraAhead, nearby: cameras } = useSpeedCameraWarning(p.fix);

  const [focus, setFocus] = useState(false);
  const [arrived, setArrived] = useState(false);
  const distance = p.fix && target ? distanceMeters(p.fix, target) : undefined;
  useEffect(() => {
    if (p.kind === "stop") setFocus((f) => nextFocus(f, distance));
  }, [p.kind, distance]);

  const near = !!p.fix && !!target && isWithin(p.fix, target, p.kind === "stop" ? DONE_RADIUS_M : BRANCH_RADIUS_M);
  // An der Filiale genügt die Nähe: Ankunft automatisch melden (schlägt es fehl, bleibt der Knopf zum Wiederholen).
  const autoDone = useRef(false);
  useEffect(() => {
    if (p.kind !== "branch" || !p.fix || !target || autoDone.current) return;
    if (isWithin(p.fix, target, BRANCH_RADIUS_M)) {
      autoDone.current = true;
      void done.run(undefined);
    }
  }, [p.kind, p.fix, target, done]);

  if (nav.status !== "ready") {
    return <LoadingScreen error={nav.error} onRetry={nav.retry} />;
  }

  const leg = nav.route?.legs[0];
  const remainingS = step?.progress.remainingDurationS ?? leg?.durationS ?? 0;
  const remainingM = step?.progress.remainingM ?? leg?.distanceM ?? 0;
  return (
    <View style={styles.screen}>
      <NavMap
        navigating
        fix={p.fix}
        colleagues={p.colleagues}
        cameras={cameras}
        target={target}
        focus={focus}
        currentLine={leg && (step ? remainingShape(leg.shape, step.progress.snap) : leg.shape)}
        upcomingLine={nav.route?.legs[1]?.shape}
      />
      <SafeAreaView edges={["top"]} style={styles.top} pointerEvents="box-none">
        {!p.lost && <Banner next={step?.progress.next ?? null} />}
        {!p.lost && cameraAhead && <SpeedCameraBanner ahead={cameraAhead} />}
        {p.statusSlot}
      </SafeAreaView>
      <SafeAreaView edges={["bottom"]} style={styles.bottom} pointerEvents="box-none">
        {!p.lost && step && (
          <View style={styles.speed}>
            <SpeedBadge limitKmh={step.limitKmh} />
          </View>
        )}
        {p.carousel}
        <TripPanel
          lost={p.lost}
          arrival={formatArrival(Date.now(), remainingS)}
          remaining={formatRemainingTime(remainingS)}
          distance={formatDistance(remainingM)}
          info={p.info}
          notice={nav.notice}
          near={near}
          doneLabel={TEXTS[p.kind].done}
          manualLabel={TEXTS[p.kind].manual}
          withNote={false}
          busy={done.busy}
          error={done.error}
          onDone={(note) => {
            if (p.kind !== "stop") return void done.run(cleanNote(note));
            // Wie die automatische Ankunft: einmal melden (nur wenn noch leer), dann das Infofenster.
            if (current) void markStopArrived(current.id);
            setArrived(true);
          }}
          top={
            current &&
            !p.carousel && (
              <View style={styles.stop}>
                <Text style={styles.stopName} numberOfLines={1} accessibilityRole="header">
                  {current.label}
                </Text>
                <StopFacts stop={current} />
              </View>
            )
          }
        >
          <QuickActions customerPhone={current?.phone} officePhone={p.officePhone} onAddAddress={p.onAddAddress} />
        </TripPanel>
        <MapCredit />
      </SafeAreaView>
      {arrived && current && (
        <ArrivalSheet
          stop={current}
          busy={done.busy}
          error={done.error}
          onFinish={(note) => void done.run(cleanNote(note))}
          onClose={() => setArrived(false)}
          menu={p.stopMenu}
        >
          <QuickActions customerPhone={undefined} officePhone={p.officePhone} onAddAddress={p.onAddAddress} />
        </ArrivalSheet>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.ink },
  top: { position: "absolute", top: 0, left: 0, right: 0, paddingHorizontal: spacing.sm, gap: spacing.sm },
  bottom: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: spacing.sm, gap: spacing.sm },
  speed: { alignSelf: "flex-start" },
  stop: { gap: spacing.xs },
  stopName: { fontSize: fontSizes.title, fontWeight: fontWeights.bold, color: theme.text },
});
