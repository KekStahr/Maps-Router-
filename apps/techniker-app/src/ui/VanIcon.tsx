import Svg, { Circle, Path, Rect } from "react-native-svg";

interface Props {
  readonly size: number;
  readonly color: string;
}

/** Kleiner Transporter von der Seite, eigene Zeichnung. */
export function VanIcon({ size, color }: Props) {
  return (
    <Svg width={size} height={size * 0.64} viewBox="0 0 100 64" accessibilityElementsHidden importantForAccessibility="no">
      <Path d="M4 10 Q4 4 10 4 H58 V48 H4 Z" fill={color} />
      <Path d="M58 14 H78 Q84 14 88 22 L96 34 Q98 38 98 42 V48 H58 Z" fill={color} />
      <Path d="M64 20 H77 L86 33 H64 Z" fill="#FFFFFF" />
      <Rect x="4" y="44" width="94" height="6" fill={color} />
      <Circle cx="26" cy="52" r="10" fill="#0E1A2B" />
      <Circle cx="26" cy="52" r="4" fill="#FFFFFF" />
      <Circle cx="78" cy="52" r="10" fill="#0E1A2B" />
      <Circle cx="78" cy="52" r="4" fill="#FFFFFF" />
    </Svg>
  );
}
