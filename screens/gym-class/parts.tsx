import { ArrowLeft } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { PLACES } from "./data";
import { colors, fonts, tight } from "./theme";

export function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && styles.pressed]}
    >
      <ArrowLeft size={26} color={colors.white} />
    </Pressable>
  );
}

type ActionProps = { label: string; quiet?: boolean; off?: boolean; onPress: () => void };

export function Action({ label, quiet, off, onPress }: ActionProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        (quiet || off) && { backgroundColor: colors.plum },
        pressed && styles.pressed,
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.2}
        style={[
          styles.actionText,
          quiet && { color: colors.white },
          off && { color: colors.muted },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** One dot for each place in the room. They fill from the left up to how many are gone. */
export function Dots({ filled, ink }: { filled: number; ink: string }) {
  const still = useReducedMotion();
  const at = useSharedValue(still ? filled : 0);

  useEffect(() => {
    at.set(
      still
        ? filled
        : withTiming(filled, { duration: 260 + filled * 55, easing: Easing.out(Easing.quad) }),
    );
  }, [filled, still, at]);

  return (
    <View aria-hidden style={styles.dots}>
      {Array.from({ length: PLACES }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the dots never change order
        <Dot key={index} index={index} at={at} ink={ink} />
      ))}
    </View>
  );
}

function Dot({ index, at, ink }: { index: number; at: SharedValue<number>; ink: string }) {
  const fill = useAnimatedStyle(() => ({
    transform: [{ scale: Math.min(Math.max(at.get() - index, 0), 1) }],
  }));
  return (
    <View style={[styles.dot, { borderColor: ink }]}>
      <Animated.View style={[styles.fill, { backgroundColor: ink }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  back: { width: 48, height: 48, marginLeft: -11, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.7 },
  action: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.mint,
  },
  actionText: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.night },
  dots: { flexDirection: "row", gap: 5 },
  dot: { width: 9, height: 9, borderWidth: 1, borderRadius: 5 },
  fill: { position: "absolute", top: -1, left: -1, width: 9, height: 9, borderRadius: 5 },
});
