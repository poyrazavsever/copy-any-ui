import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { BUS, Bus } from "./bus";
import { clock, GAP, type Line, nextBus, plural } from "./data";
import { colors, fonts, tight } from "./theme";

/** The track shows the last seven stops before yours. */
const STOPS = 7;
const REACH = STOPS * GAP;
const WIDE = 58;
const DOT = 8;
const YOU = 20;

type Props = { line: Line; passed: number; pace: number; ruled: boolean; onPress: () => void };

export function LineRow({ line, passed, pace, ruled, onPress }: Props) {
  const { width, height } = useWindowDimensions();
  const { count, due } = nextBus(line, passed);
  const after = clock(passed + due + line.every);
  const away = Math.ceil(due / GAP);
  const big = Math.min(width * 0.245, height * 0.118, 104);
  const where = away === 0 ? "At the stop" : `${plural(away, "stop")} away`;

  return (
    <Pressable
      role="button"
      aria-label={`Get on the ${line.number} to ${line.goal}, ${due ? `in ${plural(due, "minute")}` : "here now"}, next one ${after}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, ruled && styles.ruled, pressed && { opacity: 0.6 }]}
    >
      <View style={styles.top}>
        <View style={styles.badge}>
          <Text maxFontSizeMultiplier={1.1} style={styles.number}>
            {line.number}
          </Text>
        </View>
        <View style={styles.words}>
          <Text maxFontSizeMultiplier={1.2} style={styles.goal}>
            {line.goal}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.small}>
            {where}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.small}>
            Then {after}
          </Text>
        </View>
        <Text
          maxFontSizeMultiplier={1}
          style={[
            styles.due,
            { fontSize: due ? big : big * 0.56, lineHeight: big * 1.02 },
            due === 0 && { color: colors.red },
          ]}
        >
          {due || "Now"}
        </Text>
        {due > 0 && (
          <Text maxFontSizeMultiplier={1} style={styles.unit}>
            min
          </Text>
        )}
      </View>
      {/* A new bus starts again on the left, so it gets a track of its own. */}
      <Track key={count} due={due} pace={pace} />
    </Pressable>
  );
}

function Track({ due, pace }: { due: number; pace: number }) {
  const still = useReducedMotion();
  const [wide, setWide] = useState(0);
  const far = Math.min(due, REACH);
  const left = useSharedValue(far);

  // Each minute is driven slowly, towards where the bus will be when it is over.
  useEffect(() => {
    left.set(far);
    if (still || due === 0 || due > REACH) return;
    left.set(withTiming(far - 1, { duration: pace, easing: Easing.linear }));
  }, [far, due, pace, still, left]);

  const run = wide - YOU / 2;
  const move = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - left.get() / REACH) * run - WIDE }],
  }));

  return (
    <View
      aria-hidden
      style={styles.track}
      onLayout={(event) => setWide(event.nativeEvent.layout.width)}
    >
      <View style={styles.road} />
      {wide > 0 &&
        Array.from({ length: STOPS - 1 }, (_, index) => index + 1).map((stop) => (
          <View key={stop} style={[styles.dot, { left: (stop / STOPS) * run - DOT / 2 }]} />
        ))}
      <View style={styles.you} />
      {wide > 0 && (
        <Animated.View style={[styles.bus, move]}>
          <Bus
            width={WIDE}
            body={colors.blue}
            glass={colors.paper}
            stripe={colors.blue}
            tyre={colors.ink}
          />
        </Animated.View>
      )}
    </View>
  );
}

const HIGH = (WIDE * BUS.high) / BUS.long;
const styles = StyleSheet.create({
  row: { paddingVertical: 12 },
  ruled: { borderTopWidth: 2, borderTopColor: colors.line },
  top: { flexDirection: "row", alignItems: "center", gap: 14 },
  badge: {
    minWidth: 50,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    backgroundColor: colors.blue,
  },
  number: {
    ...tight,
    fontFamily: fonts.huge,
    fontSize: 30,
    letterSpacing: -0.5,
    color: colors.white,
  },
  words: { flex: 1 },
  goal: { ...tight, fontFamily: fonts.strong, fontSize: 21, lineHeight: 26, color: colors.ink },
  small: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  due: {
    ...tight,
    fontFamily: fonts.huge,
    letterSpacing: -3,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  unit: {
    ...tight,
    alignSelf: "flex-end",
    marginBottom: 14,
    marginLeft: -6,
    fontFamily: fonts.strong,
    fontSize: 17,
    color: colors.ink,
  },
  track: { height: HIGH + 16, marginTop: 6, overflow: "hidden" },
  road: {
    position: "absolute",
    right: 0,
    bottom: 8,
    left: 0,
    height: 3,
    backgroundColor: colors.ink,
  },
  dot: {
    position: "absolute",
    bottom: 9.5 - DOT / 2,
    width: DOT,
    height: DOT,
    backgroundColor: colors.paper,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: DOT,
  },
  you: {
    position: "absolute",
    right: 0,
    bottom: 9.5 - YOU / 2 + 0.5,
    width: YOU,
    height: YOU,
    backgroundColor: colors.paper,
    borderWidth: 5,
    borderColor: colors.red,
    borderRadius: YOU,
  },
  bus: { position: "absolute", bottom: 11, left: 0 },
});
