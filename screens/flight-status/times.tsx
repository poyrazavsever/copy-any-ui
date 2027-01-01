import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { clock, NEXT, NOW } from "./data";
import { colors, fonts, tight } from "./theme";

const WHOLE = NEXT.boards - NOW.lands;

/** The time between landing and boarding, drawn to scale: out of the plane, the walk, what is left. */
export function Times({ walk }: { walk: number }) {
  const still = useReducedMotion();
  const at = useSharedValue(walk);
  useEffect(() => {
    at.set(still ? walk : withTiming(walk, { duration: 380, easing: Easing.out(Easing.cubic) }));
  }, [walk, still, at]);
  const step = useAnimatedStyle(() => ({ width: `${(at.get() / WHOLE) * 100}%` }));

  return (
    <View style={styles.times}>
      <View aria-hidden style={styles.bar}>
        <View style={[styles.out, { width: `${(NOW.out / WHOLE) * 100}%` }]} />
        <Animated.View style={[styles.walk, step]} />
      </View>
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.15} style={styles.word}>
          Lands {clock(NOW.lands)}
        </Text>
        <Text maxFontSizeMultiplier={1.15} style={[styles.word, { fontFamily: fonts.strong }]}>
          {walk} min walk
        </Text>
        <Text maxFontSizeMultiplier={1.15} style={styles.word}>
          Boards {clock(NEXT.boards)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  times: { marginTop: 18, marginBottom: 14 },
  bar: {
    height: 20,
    flexDirection: "row",
    overflow: "hidden",
    backgroundColor: colors.sky,
    borderRadius: 10,
  },
  out: { backgroundColor: colors.line },
  walk: { backgroundColor: colors.coral },
  words: { flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap", marginTop: 8 },
  word: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    fontVariant: ["tabular-nums"],
    color: colors.navy,
  },
});
