import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { colors, fonts, tight } from "./theme";

type Props = {
  label: string;
  sentLabel: string;
  sent: boolean;
  disabled: boolean;
  onSend: () => void;
  onUndo: () => void;
};

/** One bar for both moments: the button's words roll up, and the answer rolls in from below. */
export function SendBar({ label, sentLabel, sent, disabled, onSend, onUndo }: Props) {
  const still = useReducedMotion();
  const turn = useSharedValue(sent ? 1 : 0);

  useEffect(() => {
    const to = sent ? 1 : 0;
    turn.set(still ? to : withSpring(to, { stiffness: 230, damping: 25 }));
  }, [sent, still, turn]);

  const before = useAnimatedStyle(() => ({
    opacity: interpolate(turn.get(), [0, 0.6], [1, 0], "clamp"),
    transform: [{ translateY: interpolate(turn.get(), [0, 1], [0, -44]) }],
  }));
  const after = useAnimatedStyle(() => ({
    opacity: interpolate(turn.get(), [0.4, 1], [0, 1], "clamp"),
    transform: [{ translateY: interpolate(turn.get(), [0, 1], [44, 0]) }],
  }));

  return (
    <View style={[styles.bar, disabled && !sent && styles.off]}>
      <Animated.View
        style={[StyleSheet.absoluteFill, before]}
        pointerEvents={sent ? "none" : "auto"}
      >
        <Pressable
          role="button"
          aria-disabled={disabled}
          aria-hidden={sent}
          disabled={disabled || sent}
          onPress={onSend}
          style={({ pressed }) => [styles.send, pressed && { opacity: 0.7 }]}
        >
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.label, disabled && !sent && styles.labelOff]}
          >
            {label}
          </Text>
        </Pressable>
      </Animated.View>
      <Animated.View
        aria-live="polite"
        style={[StyleSheet.absoluteFill, styles.after, after]}
        pointerEvents={sent ? "auto" : "none"}
      >
        {sent && (
          <>
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
              style={[styles.label, styles.says]}
            >
              {sentLabel}
            </Text>
            <Pressable
              role="button"
              aria-label="Undo"
              onPress={onUndo}
              style={({ pressed }) => [styles.undo, pressed && { opacity: 0.7 }]}
            >
              <Text maxFontSizeMultiplier={1.15} style={styles.undoWord}>
                Undo
              </Text>
            </Pressable>
          </>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 68, overflow: "hidden", backgroundColor: colors.ink, borderRadius: 20 },
  off: { backgroundColor: colors.pressed },
  send: { flex: 1, alignItems: "center", justifyContent: "center" },
  label: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 21,
    letterSpacing: -0.4,
    color: colors.onInk,
  },
  labelOff: { color: colors.soft },
  after: { flexDirection: "row", alignItems: "center", paddingLeft: 22, paddingRight: 10, gap: 10 },
  says: { flex: 1, fontSize: 19, lineHeight: 23 },
  undo: {
    height: 48,
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.onInk,
    borderRadius: 12,
  },
  undoWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
});
