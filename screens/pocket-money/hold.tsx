import { Pressable, StyleSheet, Text } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors, fonts, tight } from "./theme";

/** Has to be held for a moment, so a child does not say yes by accident. */
export function Hold({ label, onDone }: { label: string; onDone: () => void }) {
  const full = useSharedValue(0);
  const press = () =>
    full.set(
      withTiming(1, { duration: 900, easing: Easing.linear }, (finished) => {
        if (finished) scheduleOnRN(onDone);
      }),
    );
  // Letting go early runs it back; the new movement stops the old one.
  const release = () => full.set(withTiming(0, { duration: 200 }));
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: full.get() }] }));

  return (
    <Pressable
      role="button"
      aria-label={label}
      accessibilityActions={[{ name: "activate" }]}
      onAccessibilityAction={onDone}
      onPressIn={press}
      onPressOut={release}
      style={styles.hold}
    >
      <Animated.View style={[styles.fill, fill]} />
      <Text maxFontSizeMultiplier={1.15} style={styles.word}>
        Hold to say yes
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hold: {
    flex: 1,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: 26,
    backgroundColor: colors.white,
  },
  fill: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.gold,
    transformOrigin: "left",
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.ink },
});
