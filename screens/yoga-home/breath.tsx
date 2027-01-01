import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { IN, OUT } from "./data";
import { fonts, night, tight } from "./theme";

const NARROW = 0.16;

/** A line that widens while you breathe in and narrows while you breathe out. */
export function Breath({ second, running }: { second: number; running: boolean }) {
  const still = useReducedMotion();
  const at = second % (IN + OUT);
  const inhale = at < IN;
  const wide = useSharedValue(inhale ? at / IN : 1 - (at - IN) / OUT);

  useEffect(() => {
    if (!running || still) return;
    // Aims at the end of this breath again every second, so it holds still at once when paused.
    const left = inhale ? IN - at : IN + OUT - at;
    wide.set(withTiming(inhale ? 1 : 0, { duration: left * 1000, easing: Easing.linear }));
    return () => cancelAnimation(wide);
  }, [at, inhale, running, still, wide]);

  const line = useAnimatedStyle(() => {
    // Slow at both ends, as breath is.
    const part = still ? 1 : 0.5 - Math.cos(wide.get() * Math.PI) / 2;
    return { transform: [{ scaleX: NARROW + part * (1 - NARROW) }] };
  });

  return (
    <View style={styles.breath}>
      <Animated.View style={[styles.line, line]} />
      <Text maxFontSizeMultiplier={1.3} style={styles.word}>
        {running ? (inhale ? "Breathe in" : "Breathe out") : "Paused"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  breath: { gap: 18 },
  line: {
    height: 10,
    backgroundColor: night.breath,
    transformOrigin: "left",
  },
  word: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 26,
    color: night.breath,
  },
});
