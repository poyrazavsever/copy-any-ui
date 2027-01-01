import { type ReactNode, useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

/** The wall behind every page. In another room it is painted over. */
export function Wall({ colour, children }: { colour: string; children: ReactNode }) {
  const still = useReducedMotion();
  const wall = useSharedValue(colour);
  useEffect(() => {
    wall.set(still ? colour : withTiming(colour, { duration: 260 }));
  }, [colour, still, wall]);
  const painted = useAnimatedStyle(() => ({ backgroundColor: wall.get() }));
  return <Animated.View style={[styles.fill, painted]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
