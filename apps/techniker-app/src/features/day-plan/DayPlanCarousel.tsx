import { spacing } from "@maps/design-tokens";
import { StyleSheet, View } from "react-native";
import { BigButton } from "../../ui/BigButton";
import { useAction } from "../../ui/useAction";
import { StopCarousel } from "./StopCarousel";
import { StopMenuButton } from "./StopMenuButton";
import type { DayPlan } from "./useDayPlan";

interface Props {
  readonly plan: DayPlan;
  readonly centralPhone: string | null;
  /** Während der Fahrt: Knopf "Hierhin fahren" auf einer anderen Karte mit Fokus. */
  readonly withTargetButton: boolean;
}

/** Der Kartenstreifen mit ⋯-Menü, Zielwechsel und Umschalter fürs Tagesende. */
export function DayPlanCarousel({ plan, centralPhone, withTargetButton }: Props) {
  const target = useAction(plan.requestTarget);
  return (
    <StopCarousel
      items={plan.items}
      focusKey={plan.focusKey}
      dayEndLabel={plan.dayEndLabel}
      onFocus={plan.setFocus}
      corner={(item) =>
        item.kind === "stop" && <StopMenuButton stop={item.stop} centralPhone={centralPhone} onUnreachable={plan.reportUnreachableStop} />
      }
      extras={(item) => {
        if (item.kind === "day-end") {
          return (
            <View style={styles.row}>
              <BigButton compact label="Nach Hause" variant={plan.endFrom === "zuhause" ? "primary" : "secondary"} onPress={() => plan.setEndFrom("zuhause")} style={styles.item} />
              <BigButton compact label="Filiale" variant={plan.endFrom === "firma" ? "primary" : "secondary"} onPress={() => plan.setEndFrom("firma")} style={styles.item} />
            </View>
          );
        }
        if (!withTargetButton || item.stop.id === plan.current) return null;
        return <BigButton compact label="Hierhin fahren" busy={target.busy} onPress={() => void target.run(item.stop)} style={styles.go} />;
      }}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.xs },
  item: { flex: 1 },
  go: { marginTop: spacing.xs },
});
