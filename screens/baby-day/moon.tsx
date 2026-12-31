import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { night, things } from "./theme";

/** 0 awake, 1 asleep, moving slowly between the two. */
export function useNight(asleep: boolean) {
  const still = useReducedMotion();
  const at = useSharedValue(asleep ? 1 : 0);
  useEffect(() => {
    const to = asleep ? 1 : 0;
    at.set(still ? to : withTiming(to, { duration: 1100, easing: Easing.inOut(Easing.cubic) }));
  }, [asleep, still, at]);
  return at;
}

export function useSky(at: SharedValue<number>) {
  return useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(at.get(), [0, 1], [night.ground, night.asleep]),
  }));
}

/** A thin moon while the baby is awake. The shadow slides off when it falls asleep.
 * It has the colour of the sky, so draw what stands next to the moon after it. */
export function Moon({ at, size }: { at: SharedValue<number>; size: number }) {
  const sky = useSky(at);
  const slide = useAnimatedStyle(() => ({
    transform: [
      { translateX: -size * (0.2 + at.get() * 0.85) },
      { translateY: -size * (0.12 + at.get() * 0.3) },
    ],
  }));
  const round = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View aria-hidden style={[round, { backgroundColor: things.sleep.light }]}>
      <Animated.View style={[round, sky, slide]} />
    </View>
  );
}
