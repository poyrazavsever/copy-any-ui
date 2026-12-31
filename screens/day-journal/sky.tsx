import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { Sign } from "./data";
import { look, SIGNS, SignMark } from "./signs";
import { colors } from "./theme";

const RISE = { stiffness: 120, damping: 15, mass: 0.9 };
const STOPS = [0, ...SIGNS.map((_, index) => index + 1)];
const SKIES = [colors.mossPale, ...SIGNS.map((one) => one.sky)];

/** The top of the page takes the colour of the weather you picked. */
export function useSky(sign: Sign | null) {
  const still = useReducedMotion();
  const to = sign ? SIGNS.indexOf(look(sign)) + 1 : 0;
  const from = useSharedValue(to);
  const goal = useSharedValue(to);
  const at = useSharedValue(1);

  useEffect(() => {
    if (goal.get() === to) return;
    // Straight from one sky to the next, without passing through those between.
    from.set(goal.get());
    goal.set(to);
    at.set(0);
    at.set(still ? 1 : withTiming(1, { duration: 420 }));
  }, [to, still, from, goal, at]);

  return useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      at.get(),
      [0, 1],
      [interpolateColor(from.get(), STOPS, SKIES), interpolateColor(goal.get(), STOPS, SKIES)],
    ),
  }));
}

/** All five signs wait below the edge, the picked one comes up. */
export function Weather({ sign, size }: { sign: Sign | null; size: number }) {
  return (
    <View aria-hidden style={[styles.window, { width: size, height: size }]}>
      {SIGNS.map((one) => (
        <Riser key={one.id} sign={one.id} up={one.id === sign} size={size} />
      ))}
    </View>
  );
}

function Riser({ sign, up, size }: { sign: Sign; up: boolean; size: number }) {
  const still = useReducedMotion();
  const at = useSharedValue(up ? 1 : 0);
  useEffect(() => {
    const to = up ? 1 : 0;
    at.set(still ? to : up ? withSpring(1, RISE) : withTiming(0, { duration: 220 }));
  }, [up, still, at]);
  const move = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - at.get()) * size * 1.15 }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, move]}>
      <SignMark sign={sign} size={size} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ window: { overflow: "hidden" } });
