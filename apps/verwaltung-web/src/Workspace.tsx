import { useCallback, useMemo, useRef, useState } from "react";
import { ActivityFeed, ToastStack } from "./features/activity/ActivityFeed";
import { activityText, isPopupKind, isUnreachable, unreachableText, type ActivityEvent } from "./features/activity/activityText";
import { alertStopId } from "./features/activity/alertStop";
import { UnreachableAlerts, type UnreachableAlert } from "./features/activity/UnreachableAlerts";
import { BulkPlanner } from "./features/bulk-planner/BulkPlanner";
import { TourDetail } from "./features/tour-detail/TourDetail";
import type { EditRequest } from "./features/route-planner/StopRow";
import type { PreviewTour } from "./map/usePreviewLayer";
import { useActivity } from "./features/activity/useActivity";
import { useToasts } from "./features/activity/useToasts";
import { BranchSettings } from "./features/branches/BranchSettings";
import { useBranches } from "./features/branches/useBranches";
import type { SignedIn } from "./features/auth/AuthGate";
import { DayEndBoard } from "./features/day-end-board/DayEndBoard";
import { FleetMap } from "./features/fleet-map/FleetMap";
import { hasPosition } from "./features/fleet-map/applyLiveChange";
import { useLivePositions } from "./features/fleet-map/useLivePositions";
import { branchPins, homePins } from "./features/fleet-map/placePins";
import { useVans } from "./features/fleet-map/useVans";
import { AddressBiasProvider } from "./features/route-planner/AddressBias";
import { PlannerSection } from "./features/route-planner/PlannerSection";
import { useDrafts } from "./features/route-planner/useDrafts";
import { useRoutePreview } from "./features/route-planner/useRoutePreview";
import { ScheduleForm } from "./features/schedule/ScheduleForm";
import { GeneralSettings } from "./features/settings/GeneralSettings";
import { Panel } from "./features/shell/Panel";
import { useHoverMenu } from "./features/shell/useHoverMenu";
import { ProfileBar } from "./features/shell/ProfileBar";
import { Sheet, type SheetTab } from "./features/sheet/Sheet";
import { InviteForm } from "./features/technicians/InviteForm";
import { isRecent } from "./features/technicians/liveFreshness";
import { TechnicianEdit } from "./features/technicians/TechnicianEdit";
import { TechnicianList } from "./features/technicians/TechnicianList";
import { useCompany } from "./features/technicians/useCompany";
import { useTechnicians } from "./features/technicians/useTechnicians";
import { useTours } from "./features/tours/useTours";
import { useNow } from "./lib/useNow";
import type { PinStop } from "./map/useStopPins";
import "./styles/shell.css";

/** Alles nach der Anmeldung: die Karte als Bühne, darüber schwebende Panels und unten links das Menü. */
export function Workspace({ userName, signOut }: SignedIn) {
  const now = useNow(15_000);
  const company = useCompany();
  const technicians = useTechnicians();
  const branches = useBranches();
  const { tours, error: toursError, reload } = useTours();
  const live = useLivePositions();
  const drafts = useDrafts();
  const toasts = useToasts();
  const [selectedId, setSelectedId] = useState<string>();
  const [alerts, setAlerts] = useState<readonly UnreachableAlert[]>([]);
  const [editRequest, setEditRequest] = useState<EditRequest>();
  const [bulkPreview, setBulkPreview] = useState<readonly PreviewTour[]>([]);
  const [sheet, setSheet] = useState<{ open: boolean; tab: SheetTab }>({ open: false, tab: "plan" });
  const closeSheet = useCallback(() => setSheet((s) => ({ ...s, open: false })), []);
  const openSheet = (tab: SheetTab) => setSheet({ open: true, tab });
  const hover = useHoverMenu(sheet.open, () => openSheet(sheet.tab), closeSheet);

  const names = useMemo(() => new Map(technicians.technicians.map((t) => [t.id, t.display_name])), [technicians.technicians]);
  const namesRef = useRef(names);
  namesRef.current = names;
  const { show } = toasts;
  const toastNotify = useRef(toasts.notify);
  toastNotify.current = toasts.notify;
  const onFresh = useCallback(
    (event: ActivityEvent) => {
      const name = namesRef.current.get(event.technician_id) ?? "Ein Techniker";
      if (isUnreachable(event.kind)) {
        const text = unreachableText(event, name);
        setAlerts((all) => (all.some((a) => a.event.id === event.id) ? all : [...all, { event, text }]));
        if (toastNotify.current && document.hidden) new Notification("Kunde nicht erreicht", { body: text });
        return;
      }
      if (!isPopupKind(event.kind)) return;
      const text = activityText(event, namesRef.current.get(event.technician_id) ?? "Ein Techniker");
      if (text) show(event.id, text);
    },
    [show],
  );
  const activity = useActivity(onFresh);

  const toursByTechnician = useMemo(() => new Map(tours.map((t) => [t.technician_id, t])), [tours]);
  const selected = technicians.technicians.find((t) => t.id === selectedId);
  const tour = selected ? toursByTechnician.get(selected.id) : undefined;
  const selectedLive = selected ? live.get(selected.id) : undefined;
  const livePoint = hasPosition(selectedLive) ? { lat: selectedLive.lat, lng: selectedLive.lng } : undefined;
  const recentLive = isRecent(selectedLive?.updated_at, now) ? livePoint : undefined;
  const preview = useRoutePreview({ technicianId: selected?.id, tour, recentLive });

  // Nur neu aufbauen, wenn sich Stopps wirklich ändern, nicht bei jedem Update fremder Touren.
  const pinKey = (tour?.stops ?? []).map((s) => `${s.id}:${s.lat}:${s.lng}:${s.status}:${s.label}`).join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pins = useMemo<PinStop[]>(() => (tour?.stops ?? []).map((s) => ({ id: s.id, label: s.label, lat: s.lat, lng: s.lng, status: s.status })), [pinKey]);

  const vans = useVans(technicians.technicians, live, toursByTechnician, now, selectedId);
  const branchMarks = useMemo(() => branchPins(branches.branches), [branches.branches]);
  const homeMarks = useMemo(() => homePins(technicians.technicians, toursByTechnician), [technicians.technicians, toursByTechnician]);
  const mainBranch = branches.branches[0];
  const bias = useMemo(() => (mainBranch ? { lat: mainBranch.lat, lng: mainBranch.lng } : undefined), [mainBranch]);
  const dayEndCount = tours.filter((t) => t.day_end).length;
  const closeAlert = (id: number) => setAlerts((all) => all.filter((a) => a.event.id !== id));
  const reschedule = (event: ActivityEvent) => {
    const stopId = alertStopId(tours, event);
    setSelectedId(event.technician_id);
    if (stopId) setEditRequest({ stopId, at: Date.now() });
    openSheet("plan");
    closeAlert(event.id);
  };

  return (
    <AddressBiasProvider value={bias}>
    <div className="stage">
      <FleetMap
        vans={vans}
        selectedId={selectedId}
        onSelect={setSelectedId}
        route={preview.route}
        routeError={preview.error}
        stops={pins}
        livePosition={livePoint}
        branches={branchMarks}
        homes={homeMarks}
        preview={bulkPreview}
      />
      <div className="dock">
        <Panel className="panel-tech" title="Techniker" badge={technicians.technicians.length ? String(technicians.technicians.length) : undefined}>
          {toursError && (
            <p className="error-text" role="alert">
              Die Touren konnten nicht geladen werden. <button type="button" className="btn link" onClick={() => void reload()}>Noch einmal versuchen</button>
            </p>
          )}
          <TechnicianList
            technicians={technicians.technicians}
            loading={technicians.loading}
            error={technicians.error}
            onRetry={() => void technicians.reload()}
            toursByTechnician={toursByTechnician}
            live={live}
            company={company.settings}
            now={now}
            selectedId={selectedId}
            onSelect={setSelectedId}
            detail={(t) => (
              <>
                <TourDetail
                  technician={t}
                  tour={toursByTechnician.get(t.id)}
                  technicians={technicians.technicians}
                  toursByTechnician={toursByTechnician}
                  reload={reload}
                />
                <TechnicianEdit
                  key={`edit-${t.id}`}
                  technician={t}
                  company={company.settings}
                  branches={branches.branches}
                  onPlan={() => openSheet("plan")}
                  onChanged={() => void technicians.reload()}
                  onRemoved={() => {
                    setSelectedId(undefined);
                    void technicians.reload();
                  }}
                />
              </>
            )}
          />
        </Panel>
        <Panel className="panel-dayend" title="Feierabend" badge={dayEndCount ? String(dayEndCount) : undefined} defaultOpen={dayEndCount > 0}>
          <DayEndBoard tours={tours} names={names} />
        </Panel>
        <Panel className="panel-activity" title="Verlauf heute">
          <ActivityFeed events={activity.events} names={names} error={activity.error} onRetry={activity.retry} />
        </Panel>
      </div>
      <ProfileBar
        company={company.name}
        userName={userName}
        sheetOpen={sheet.open}
        // Mausklick öffnet nur (Hover hat es meist schon getan), Tippen und Tastatur schalten um.
        onActivate={(fromMouse) => (sheet.open && !fromMouse ? closeSheet() : openSheet(sheet.tab))}
        onPointerEnter={hover.onPointerEnter}
        onPointerLeave={hover.onPointerLeave}
      />
      <Sheet open={sheet.open} tab={sheet.tab} onTab={(tab) => setSheet({ open: true, tab })} onClose={closeSheet} {...hover}>
        {sheet.tab === "plan" && (
          <PlannerSection
            technicians={technicians.technicians}
            selectedId={selectedId}
            onSelect={setSelectedId}
            toursByTechnician={toursByTechnician}
            live={live}
            company={company.settings}
            branches={branches.branches}
            now={now}
            draftOf={drafts.draftOf}
            onDraft={drafts.update}
            onClearDraft={drafts.clear}
            reload={reload}
            editRequest={editRequest}
          />
        )}
        {sheet.tab === "bulk" && (
          <BulkPlanner technicians={technicians.technicians} company={company.settings} branches={branches.branches} reload={reload} onPreview={setBulkPreview} />
        )}
        {sheet.tab === "invite" && <InviteForm onInvited={() => void technicians.reload()} />}
        {sheet.tab === "hours" && <ScheduleForm company={company} />}
        {sheet.tab === "settings" && (
          <GeneralSettings
            company={company}
            branches={branches.branches}
            branchesFailed={branches.error}
            onBranchesChanged={branches.reload}
            notify={toasts.notify}
            notifySupported={toasts.supported}
            onToggleNotify={() => void toasts.toggleNotifications()}
            signOut={signOut}
          />
        )}
      </Sheet>
      <ToastStack toasts={toasts.toasts} onDismiss={toasts.dismiss}>
        <UnreachableAlerts alerts={alerts} onReschedule={reschedule} onClose={closeAlert} />
      </ToastStack>
    </div>
    </AddressBiasProvider>
  );
}
