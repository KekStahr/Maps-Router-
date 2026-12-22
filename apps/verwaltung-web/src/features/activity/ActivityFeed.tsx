import "./activity.css";
import { formatTime } from "../../lib/formatTime";
import { activityText, type ActivityEvent } from "./activityText";
import type { Toast } from "./useToasts";

interface Props {
  readonly events: readonly ActivityEvent[];
  readonly names: ReadonlyMap<string, string>;
  readonly error: boolean;
  readonly onRetry: () => void;
}

/** Verlauf heute: links die Uhrzeit, rechts was passiert ist. Neueste oben. */
export function ActivityFeed({ events, names, error, onRetry }: Props) {
  const lines = events.flatMap((e) => {
    const text = activityText(e, names.get(e.technician_id) ?? "Ein Techniker");
    return text ? [{ id: e.id, time: formatTime(e.created_at), text }] : [];
  });
  if (error) {
    return (
      <p className="error-text">
        Der Verlauf konnte nicht geladen werden.{" "}
        <button type="button" className="btn link" onClick={onRetry}>
          Noch einmal versuchen
        </button>
      </p>
    );
  }
  if (lines.length === 0) return <p className="empty">Heute ist noch nichts passiert.</p>;
  return (
    <ol className="activity-list">
      {lines.map((line) => (
        <li key={line.id}>
          <time className="activity-time num">{line.time}</time>
          <span>{line.text}</span>
        </li>
      ))}
    </ol>
  );
}

export function ToastStack({ toasts, onDismiss }: { toasts: readonly Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <p key={t.id} className="toast">
          <span>{t.text}</span>
          <button type="button" className="icon-btn" aria-label="Hinweis schließen" onClick={() => onDismiss(t.id)}>
            <svg viewBox="0 0 20 20" width="14" height="14"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </p>
      ))}
    </div>
  );
}
