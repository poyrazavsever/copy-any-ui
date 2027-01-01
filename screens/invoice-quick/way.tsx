import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type { Step } from "./data";
import { colors, fonts, tight } from "./theme";

const STOPS = ["Sent", "Seen", "Reminded", "Paid"];
const DOT = 20;

/** The way of one invoice as a line that grows from stop to stop. */
export function Way({ step, when }: { step: Step; when: string[] }) {
  const still = useReducedMotion();
  const at = useSharedValue<number>(step);

  useEffect(() => {
    at.set(still ? step : withTiming(step, { duration: 620, easing: Easing.out(Easing.cubic) }));
  }, [step, still, at]);

  const line = useAnimatedStyle(() => ({ height: `${(at.get() / (STOPS.length - 1)) * 100}%` }));

  return (
    <View style={styles.way}>
      <View aria-hidden style={styles.track}>
        <Animated.View style={[styles.line, line]} />
      </View>
      {STOPS.map((name, index) => {
        const day = when[index];
        // Nobody needed a reminder: the line goes past, the stop stays empty.
        const done = index <= step && !!day;
        return (
          <View key={name} style={styles.stop}>
            <View aria-hidden style={[styles.dot, done && styles.done]} />
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.name, done && { fontFamily: fonts.strong, color: colors.ink }]}
            >
              {name}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.day}>
              {done ? day : index === 2 && index < step ? "Not needed" : "Not yet"}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const HIGH = 48;
const styles = StyleSheet.create({
  way: { paddingHorizontal: 20 },
  track: {
    position: "absolute",
    top: HIGH / 2,
    bottom: HIGH / 2,
    left: 20 + DOT / 2 - 2,
    width: 4,
    backgroundColor: colors.line,
  },
  line: { width: 4, backgroundColor: colors.green },
  stop: { height: HIGH, flexDirection: "row", alignItems: "center", gap: 16 },
  dot: {
    width: DOT,
    height: DOT,
    backgroundColor: colors.page,
    borderWidth: 4,
    borderColor: colors.line,
    borderRadius: 3,
  },
  done: { backgroundColor: colors.green, borderColor: colors.green },
  name: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 18, color: colors.muted },
  day: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
});
