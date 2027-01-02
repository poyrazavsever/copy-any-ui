import { useEffect } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { clock, type runAt } from "./data";
import { digits } from "./parts";
import { colors, fonts, tight } from "./theme";

type BarProps = { name: string; pace: number; long: number; order: number; best: boolean };

function Bar({ name, pace, long, order, best }: BarProps) {
  const still = useReducedMotion();
  const out = useSharedValue(still ? 1 : 0.7);
  useEffect(() => {
    if (still) out.set(1);
    else
      out.set(
        withDelay(order * 50, withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) })),
      );
  }, [still, order, out]);
  const grow = useAnimatedStyle(() => ({ width: long * out.get() }));
  const color = best ? colors.ink : colors.white;

  return (
    <Animated.View style={[styles.bar, best && styles.best, grow]}>
      <Text maxFontSizeMultiplier={1.15} style={[styles.name, { color }]}>
        {name}
      </Text>
      <Text maxFontSizeMultiplier={1.15} style={[styles.pace, { color }]}>
        {clock(pace)}
      </Text>
    </Animated.View>
  );
}

/** A bar for each kilometre, out from the edge: the longer, the faster. The fastest is white. */
export function Bars({ run }: { run: ReturnType<typeof runAt> }) {
  const { width } = useWindowDimensions();
  const rows = run.splits.map((pace, index) => ({ name: `${index + 1}`, pace }));
  // A few metres past the line are not worth a bar.
  if (run.metres >= 100 || rows.length === 0) rows.push({ name: `${run.metres} m`, pace: run.now });
  const fast = Math.min(...rows.map((row) => row.pace));
  const best = run.splits.indexOf(Math.min(...run.splits));
  const slow = Math.max(...rows.map((row) => row.pace));
  const room = width - 24;
  // Paces lie close together, so the bars show the gap between them, not the time from zero.
  const long = (pace: number) => room * (1 - (0.42 * (pace - fast)) / Math.max(slow - fast, 30));

  return (
    <View style={styles.bars}>
      {rows.map((row, index) => (
        <Bar
          key={row.name}
          name={row.name}
          pace={row.pace}
          long={long(row.pace)}
          order={index}
          best={index === best && rows.length > 1}
        />
      ))}
      <Text maxFontSizeMultiplier={1.3} style={styles.note}>
        The longer the bar, the faster.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { gap: 5, marginTop: 20, marginBottom: 20 },
  bar: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 24,
    paddingRight: 14,
    backgroundColor: colors.ink,
  },
  best: { backgroundColor: colors.white },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 16, lineHeight: 22 },
  pace: { ...digits, fontSize: 18, lineHeight: 24 },
  note: {
    ...tight,
    marginTop: 5,
    paddingHorizontal: 24,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
});
