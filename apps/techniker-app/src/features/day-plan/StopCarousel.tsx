import { spacing } from "@maps/design-tokens";
import { useEffect, useRef, type ReactNode } from "react";
import { ScrollView, StyleSheet, useWindowDimensions, type ScrollViewInstance } from "react-native";
import { cardWidth, type CarouselItem } from "./dayPlan";
import { StopCard } from "./StopCard";

interface Props {
  readonly items: readonly CarouselItem[];
  readonly focusKey: string;
  readonly dayEndLabel: string;
  readonly onFocus: (key: string) => void;
  /** ⋯-Knopf und Zusatzknöpfe, nur für die Karte mit Fokus. */
  readonly corner?: (item: CarouselItem) => ReactNode;
  readonly extras?: (item: CarouselItem) => ReactNode;
}

const GAP = spacing.sm;

/** Wischbare Karten des Tages, rastet je Karte ein; die Karte mit Fokus steht in der Mitte. */
export function StopCarousel({ items, focusKey, dayEndLabel, onFocus, corner, extras }: Props) {
  const { width } = useWindowDimensions();
  const cardW = cardWidth(width);
  const side = (width - cardW) / 2;
  const ref = useRef<ScrollViewInstance>(null);
  const index = Math.max(0, items.findIndex((i) => i.key === focusKey));

  useEffect(() => {
    ref.current?.scrollTo({ x: index * (cardW + GAP), animated: true });
  }, [index, cardW]);

  return (
    <ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={cardW + GAP}
      decelerationRate="fast"
      contentContainerStyle={[styles.row, { paddingHorizontal: side }]}
      style={styles.strip}
    >
      {items.map((item) => {
        const focused = item.key === focusKey;
        const common = { width: cardW, focused, onPress: () => onFocus(item.key), corner: focused && corner?.(item), children: focused && extras?.(item) };
        return item.kind === "stop" ? (
          <StopCard
            key={item.key}
            {...common}
            kicker={`Stopp ${item.number}`}
            title={item.stop.label}
            subtitle={item.stop.address !== item.stop.label ? item.stop.address : undefined}
            stop={item.stop}
            dim={!item.tappable}
            tappable={item.tappable}
          />
        ) : (
          <StopCard key={item.key} {...common} kicker="Tagesende" title={dayEndLabel} dim={false} tappable />
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Die Karte bleibt im Hintergrund antippbar: der Streifen ist nur so hoch wie die Karten.
  strip: { flexGrow: 0, marginHorizontal: -spacing.sm },
  row: { gap: GAP, alignItems: "flex-end" },
});
