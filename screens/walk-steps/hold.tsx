import { Pressable, StyleSheet, Text } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors, fonts, tight } from "./theme";

const HOLD = 900;

type Props = {
  /** With this on, a plain tap is enough. */
  tap: boolean;
  onDone: () => void;
};

/** Ends the walk only after you have held it down, so a pocket cannot do it. */
export function HoldToStop({ tap, onDone }: Props) {
  const at = useSharedValue(0);
  const fill = useAnimatedStyle(() => ({ width: `${at.get() * 100}%` }));
  const down = () =>
    at.set(
      withTiming(1, { duration: HOLD, easing: Easing.linear }, (finished) => {
        if (finished) scheduleOnRN(onDone);
      }),
    );
  return (
    <Pressable
      role="button"
      aria-label={tap ? "Stop" : "Hold to stop"}
      onPress={tap ? onDone : undefined}
      onPressIn={tap ? undefined : down}
      onPressOut={() => at.set(withTiming(0, { duration: 200 }))}
      // A screen reader cannot hold, its double tap stops the walk.
      accessibilityActions={[{ name: "activate" }]}
      onAccessibilityAction={onDone}
      style={styles.button}
    >
      <Animated.View style={[styles.fill, fill]} />
      <Text maxFontSizeMultiplier={1.2} style={styles.label}>
        {tap ? "Stop" : "Hold to stop"}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: 14,
    backgroundColor: colors.path,
  },
  fill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.tangerine,
  },
  label: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.ink },
});
