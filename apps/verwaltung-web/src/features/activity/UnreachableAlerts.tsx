import type { ActivityEvent } from "./activityText";

export interface UnreachableAlert {
  readonly event: ActivityEvent;
  readonly text: string;
}

interface Props {
  readonly alerts: readonly UnreachableAlert[];
  readonly onReschedule: (event: ActivityEvent) => void;
  readonly onClose: (id: number) => void;
}

/** "Kunde nicht erreicht": bleibt stehen, bis das Büro reagiert. */
export function UnreachableAlerts({ alerts, onReschedule, onClose }: Props) {
  if (alerts.length === 0) return null;
  return (
    <div className="alert-stack" role="region" aria-label="Kunden nicht erreicht">
      {alerts.map(({ event, text }) => (
        <section key={event.id} className="alert-card" role="alert">
          <p className="alert-title">Kunde nicht erreicht</p>
          <p>{text}</p>
          <div className="row-actions">
            <button type="button" className="btn small primary" onClick={() => onReschedule(event)}>Neuen Termin setzen</button>
            <button type="button" className="btn small" onClick={() => onClose(event.id)}>Schließen</button>
          </div>
        </section>
      ))}
    </div>
  );
}
