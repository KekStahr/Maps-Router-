import { durations } from "@maps/design-tokens";
import { useEffect } from "react";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { theme } from "../../ui/theme";
import { VanIcon } from "../../ui/VanIcon";

const HOP_HEIGHT = 18;

/** Der hüpfende Van. Bei "Bewegung reduzieren" im System steht er still. */
export function BouncingVan() {
  const lift = useSharedValue(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      lift.value = 0;
      return;
    }
    const half = durations.vanBounce / 2;
    lift.value = withRepeat(withSequence(withTiming(-HOP_HEIGHT, { duration: half }), withTiming(0, { duration: half })), -1);
    return () => cancelAnimation(lift);
  }, [reduceMotion, lift]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }));
  return (
    <Animated.View style={style}>
      <VanIcon size={140} color={theme.accent} />
    </Animated.View>
  );
}
