import { ConfirmDialog } from "../../ui/ConfirmDialog";
import { UnreachableSheet } from "./UnreachableSheet";
import type { DayPlan } from "./useDayPlan";

/** Rückfrage beim Überspringen und die Auswahl nach "nicht erreicht", über jedem Bildschirm. */
export function DayPlanOverlays({ plan }: { readonly plan: DayPlan }) {
  return (
    <>
      <ConfirmDialog
        visible={plan.pending !== null}
        title="Du überspringst gerade einen Kunden. Sicher?"
        text={plan.pending ? `Nächstes Ziel: ${plan.pending.label}. Die anderen bleiben offen.` : undefined}
        busy={plan.confirm.busy}
        error={plan.confirm.error}
        onConfirm={() => void plan.confirm.run()}
        onCancel={plan.cancelPending}
      />
      <UnreachableSheet stop={plan.unreachable} choices={plan.choices} onChoose={plan.chooseUnreachable} onClose={plan.closeUnreachable} />
    </>
  );
}
