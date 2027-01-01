import { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { colors } from "./theme";

type Props = { label: string; on: boolean; onPress: () => void };

export function Switch({ label, on, onPress }: Props) {
  const still = useReducedMotion();
  const at = useSharedValue(on ? 1 : 0);

  useEffect(() => {
    at.set(still ? Number(on) : withSpring(Number(on), { stiffness: 380, damping: 30 }));
  }, [on, still, at]);

  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(at.get(), [0, 1], ["#A3968D", colors.teal]),
  }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * 22 }] }));

  return (
    <Pressable
      role="switch"
      aria-label={label}
      aria-checked={on}
      onPress={onPress}
      style={styles.touch}
    >
      <Animated.View style={[styles.track, track]}>
        <Animated.View style={[styles.knob, knob]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touch: { width: 56, height: 48, justifyContent: "center" },
  track: { height: 34, padding: 4, borderRadius: 17 },
  knob: { width: 26, height: 26, backgroundColor: "#FFFFFF", borderRadius: 13 },
});
