import { View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { kindShape, KIND_LABEL, type SpeedCameraKind } from "./cameraKind";

const RED = "#D0021B";

/**
 * Zwei Symbole mit demselben roten Ring ("Blitzer"), aber klar verschiedener Form:
 * Standblitzer = dunkler Kasten auf einem Mast, mobiler Blitzer = Kamera auf einem Stativ.
 */
export function CameraIcon({ kind, size = 40 }: { readonly kind: SpeedCameraKind; readonly size?: number }) {
  return (
    <View accessible accessibilityLabel={KIND_LABEL[kind]} style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 40 40">
        <Circle cx="20" cy="20" r="18" fill="#FFFFFF" stroke={RED} strokeWidth="4" />
        {kindShape(kind) === "pole" ? (
          <>
            <Rect x="18.5" y="19" width="3" height="13" fill="#44505F" />
            <Rect x="9" y="9" width="19" height="11" rx="2" fill="#22303F" />
            <Circle cx="24" cy="14.5" r="3.2" fill="#9FD2FF" stroke="#FFFFFF" strokeWidth="1" />
          </>
        ) : (
          <>
            <Path d="M20 21 L11 32 M20 21 L29 32 M20 21 L20 32" stroke="#44505F" strokeWidth="2.2" strokeLinecap="round" />
            <Rect x="10" y="9" width="17" height="11" rx="2" fill="#22303F" />
            <Rect x="26" y="12" width="4.5" height="5" rx="1" fill="#22303F" />
            <Circle cx="17" cy="14.5" r="3.2" fill="#9FD2FF" stroke="#FFFFFF" strokeWidth="1" />
          </>
        )}
      </Svg>
    </View>
  );
}
