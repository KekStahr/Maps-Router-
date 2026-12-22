import { useId, useState, type ReactNode } from "react";

interface Props {
  readonly title: string;
  /** Kurzer Zusatz im Kopf, z. B. die Anzahl. */
  readonly badge?: string | undefined;
  readonly className: string;
  readonly defaultOpen?: boolean;
  readonly children: ReactNode;
}

/** Schwebende Glasfläche mit Kopf, der sie ein- und ausklappt. */
export function Panel({ title, badge, className, defaultOpen = true, children }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <section className={`panel ${className}`} data-open={open} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="panel-head">
        <button type="button" aria-expanded={open} aria-controls={`${id}-body`} onClick={() => setOpen((o) => !o)}>
          <span className="panel-title">{title}</span>
          {badge && <span className="panel-badge num">{badge}</span>}
          <svg className="panel-chevron" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
            <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </h2>
      <div id={`${id}-body`} className="panel-body" hidden={!open}>
        {children}
      </div>
    </section>
  );
}
