import type { ManeuverKind } from "@maps/domain";
import Svg, { Circle, Path, Polygon, Rect } from "react-native-svg";
import { maneuverIcon } from "./maneuverIcon";

interface Props {
  readonly kind: ManeuverKind;
  readonly size: number;
  readonly color: string;
}

/** Eigene Abbiege-Symbole (kein fremdes Bildmaterial), alle in einem 48er-Raster gezeichnet. */
export function ManeuverArrow({ kind, size, color }: Props) {
  const { glyph, rotation } = maneuverIcon(kind);
  const stroke = { stroke: color, strokeWidth: 6, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityElementsHidden importantForAccessibility="no">
      {glyph === "arrow" && (
        <Path d="M24 4 L40 22 H30 V44 H18 V22 H8 Z" fill={color} transform={`rotate(${rotation} 24 24)`} />
      )}
      {glyph === "uturn" && (
        <>
          <Path d="M13 44 V20 A10 10 0 0 1 33 20 V30" {...stroke} />
          <Polygon points="24,28 42,28 33,41" fill={color} />
        </>
      )}
      {glyph === "roundabout" && (
        <>
          <Circle cx="24" cy="30" r="10" {...stroke} />
          <Path d="M24 46 V40 M24 20 V12" {...stroke} />
          <Polygon points="14,12 34,12 24,2" fill={color} />
        </>
      )}
      {glyph === "flag" && (
        <>
          <Path d="M12 6 V44" {...stroke} />
          <Polygon points="12,8 40,16 12,26" fill={color} />
        </>
      )}
      {glyph === "ferry" && (
        <>
          <Path d="M5 28 H43 L37 40 H11 Z" fill={color} />
          <Rect x="15" y="14" width="18" height="12" fill={color} />
        </>
      )}
    </Svg>
  );
}
