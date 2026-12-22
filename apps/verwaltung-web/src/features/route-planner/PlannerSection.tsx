import type { BranchRow } from "@maps/backend-client";
import type { CompanySettings, FullTour, LiveRow, Technician } from "../../data/rows";
import type { Draft } from "./draft";
import { RoutePlanner } from "./RoutePlanner";
import type { EditRequest } from "./StopRow";

interface Props {
  readonly technicians: readonly Technician[];
  readonly selectedId: string | undefined;
  readonly onSelect: (id: string) => void;
  readonly toursByTechnician: ReadonlyMap<string, FullTour>;
  readonly live: ReadonlyMap<string, LiveRow>;
  readonly company: CompanySettings | undefined;
  readonly branches: readonly BranchRow[];
  readonly now: number;
  readonly draftOf: (id: string) => Draft;
  readonly onDraft: (id: string, change: (draft: Draft) => Draft) => void;
  readonly onClearDraft: (id: string) => void;
  readonly reload: () => Promise<void>;
  readonly editRequest?: EditRequest | undefined;
}

/** "Route planen": Techniker wählen, dann die Tour wie bisher bearbeiten. */
export function PlannerSection(props: Props) {
  const { technicians, selectedId } = props;
  const selected = technicians.find((t) => t.id === selectedId);
  if (technicians.length === 0) return <p className="empty">Noch keine Techniker. Lade zuerst einen Mitarbeiter ein.</p>;
  return (
    <div className="sheet-stack">
      <label className="planner-pick">
        Techniker
        <select value={selectedId ?? ""} onChange={(e) => props.onSelect(e.target.value)}>
          <option value="" disabled>Bitte wählen</option>
          {technicians.map((t) => (
            <option key={t.id} value={t.id}>{t.display_name}</option>
          ))}
        </select>
      </label>
      {selected ? (
        <RoutePlanner
          key={selected.id}
          technician={selected}
          tour={props.toursByTechnician.get(selected.id)}
          live={props.live.get(selected.id)}
          company={props.company}
          branches={props.branches}
          now={props.now}
          draft={props.draftOf(selected.id)}
          onDraft={(change) => props.onDraft(selected.id, change)}
          onClearDraft={() => props.onClearDraft(selected.id)}
          reload={props.reload}
          editRequest={props.editRequest}
        />
      ) : (
        <p className="empty">Wähle einen Techniker, um seine Tour zu planen.</p>
      )}
    </div>
  );
}
