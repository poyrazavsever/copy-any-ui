import { memo, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { RATE } from "./data";
import type { Recording } from "./index";
import { colors, fonts, tight } from "./theme";

/** From one bar to the next. */
const STEP = 7;
/** Where new bars appear, as a part of the width. */
const HEAD = 0.74;

type Props = { recording: Recording; running: boolean };

/** The wave while it is recorded: every bar grows at the line and then travels to the left. */
export function Wave({ recording, running }: Props) {
  const still = useReducedMotion();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { levels, marks } = recording;
  const count = levels.length;
  const head = Math.round(size.width * HEAD);
  const run = useSharedValue(count * STEP);

  useEffect(() => {
    const to = count * STEP;
    // Exactly as long as it takes until the next level, so the wave glides and never steps.
    const glide = running && !still;
    run.set(glide ? withTiming(to, { duration: 1000 / RATE, easing: Easing.linear }) : to);
  }, [count, running, still, run]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: -run.get() }] }));

  const first = Math.max(0, count - Math.ceil(head / STEP) - 4);
  return (
    <View
      aria-hidden
      style={styles.wave}
      onLayout={({ nativeEvent: { layout } }) =>
        setSize({ width: layout.width, height: layout.height })
      }
    >
      <View style={styles.rest} />
      <Animated.View style={[styles.track, { left: head }, move]}>
        {levels.slice(first).map((level, index) => (
          <Bar
            // biome-ignore lint/suspicious/noArrayIndexKey: a bar is its place in time.
            key={first + index}
            at={first + index}
            high={Math.max(4, level * (size.height - 44))}
            grows={running && !still}
          />
        ))}
        {marks.map(
          (at, index) =>
            at >= first && (
              <View key={at} style={[styles.mark, { left: at * STEP }]}>
                <Text maxFontSizeMultiplier={1} style={styles.number}>
                  {index + 1}
                </Text>
                <View style={styles.flag} />
              </View>
            ),
        )}
      </Animated.View>
      <View style={[styles.head, { left: head + 4 }]} />
    </View>
  );
}

type BarProps = { at: number; high: number; grows: boolean };

const Bar = memo(function Bar({ at, high, grows }: BarProps) {
  const up = useSharedValue(grows ? 0.1 : 1);
  useEffect(() => {
    up.set(withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) }));
  }, [up]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: up.get() }] }));
  return (
    <Animated.View
      style={[styles.bar, { left: at * STEP, height: high, marginTop: -high / 2 }, style]}
    />
  );
});

const styles = StyleSheet.create({
  wave: { flex: 1, minHeight: 130, overflow: "hidden" },
  rest: {
    position: "absolute",
    left: 0,
    right: 0,
    top: "50%",
    height: 1,
    backgroundColor: colors.line,
  },
  track: { position: "absolute", top: 0, bottom: 0, width: 1 },
  bar: { position: "absolute", top: "50%", width: 4, backgroundColor: colors.ink, borderRadius: 2 },
  mark: { position: "absolute", top: 0, bottom: 0, width: 30 },
  number: {
    ...tight,
    marginLeft: -3,
    fontFamily: fonts.figures,
    fontSize: 17,
    lineHeight: 20,
    color: colors.red,
  },
  flag: { flex: 1, width: 4, backgroundColor: colors.red },
  head: { position: "absolute", top: 0, bottom: 0, width: 1.5, backgroundColor: colors.ink },
});
