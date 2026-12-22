import Svg, { Path } from "react-native-svg";

/** Telefonhörer: zeigt, dass ein Tipp anruft. */
export function PhoneIcon({ size = 26, color = "#EAF0F7" }: { readonly size?: number; readonly color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path
        d="M6.6 3.5 9 3l1.6 4-1.9 1.4a11 11 0 0 0 5.9 5.9L16.1 12.5l4 1.6-.5 2.4A2.6 2.6 0 0 1 17 18.6 14.6 14.6 0 0 1 5.4 7a2.6 2.6 0 0 1 1.2-3.5z"
        fill={color}
      />
    </Svg>
  );
}
