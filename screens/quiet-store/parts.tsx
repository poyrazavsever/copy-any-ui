import { ArrowLeft } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { colors, fonts, tight } from "./theme";

export function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={25} strokeWidth={1.6} color={colors.plum} />
    </Pressable>
  );
}

/** A word you can tap, with the number of pieces in the order. */
export function OrderLink({ count, onPress }: { count: number; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label={`Open order, ${count} pieces`}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && { opacity: 0.5 }]}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.linkText}>{`Order (${count})`}</Text>
    </Pressable>
  );
}

export function MainButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.main, pressed && { backgroundColor: colors.plumSoft }]}
    >
      <Text maxFontSizeMultiplier={1.4} style={styles.mainText}>
        {label}
      </Text>
    </Pressable>
  );
}

type ToggleProps = { label: string; on: boolean; onChange: (on: boolean) => void };

/** A switch in the shop's own colours, the same on both systems. */
export function Toggle({ label, on, onChange }: ToggleProps) {
  const still = useReducedMotion();
  const at = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    at.set(still ? Number(on) : withTiming(on ? 1 : 0, { duration: 180 }));
  }, [on, still, at]);
  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(at.get(), [0, 1], ["#A98F96", colors.plum]),
  }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * 20 }] }));
  return (
    <Pressable
      role="switch"
      aria-label={label}
      aria-checked={on}
      onPress={() => onChange(!on)}
      style={styles.toggle}
    >
      <Animated.View style={[styles.track, track]}>
        <Animated.View style={[styles.knob, knob]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  link: { minHeight: 48, justifyContent: "center", paddingHorizontal: 4 },
  linkText: { ...tight, fontFamily: fonts.body, fontSize: 19, color: colors.plum },
  toggle: { width: 56, height: 48, justifyContent: "center", alignItems: "center" },
  track: { width: 50, height: 30, borderRadius: 15, padding: 3 },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.onPlum },
  main: {
    minHeight: 58,
    paddingHorizontal: 24,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.plum,
  },
  mainText: { ...tight, fontFamily: fonts.strong, fontSize: 19, color: colors.onPlum },
});
