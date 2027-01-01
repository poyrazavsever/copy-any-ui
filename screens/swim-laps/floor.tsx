import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { colors } from "./theme";

const LINE = 60;
/** The lane is this many screens long. */
const SCREENS = 3;

/** The line on the floor, as you see it under you. Every length takes you to its other end. */
export function Floor({ lengths, high }: { lengths: number; high: number }) {
  const still = useReducedMotion();
  const end = lengths % 2;
  const at = useSharedValue(end);

  useEffect(() => {
    at.set(still ? end : withTiming(end, { duration: 1100, easing: Easing.inOut(Easing.cubic) }));
  }, [end, still, at]);

  const move = useAnimatedStyle(() => ({
    transform: [{ translateY: -at.get() * (SCREENS - 1) * high }],
  }));

  return (
    <Animated.View aria-hidden style={[styles.floor, { height: high * SCREENS }, move]}>
      <View style={[styles.cross, { top: high * 0.2 }]} />
      <View style={[styles.line, { top: high * 0.2, bottom: high * 0.2 }]} />
      <View style={[styles.cross, { bottom: high * 0.2 }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  floor: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    pointerEvents: "none",
  },
  line: { position: "absolute", width: LINE, backgroundColor: colors.floor },
  cross: { position: "absolute", width: 240, height: LINE, backgroundColor: colors.floor },
});
