import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { type Catch, type Day, dayText, type KindId, kindOf } from "./data";
import { Fish } from "./fish";
import { colors, fonts, tight } from "./theme";

/** Points for each cm of fish: every fish hangs here at its true size. */
const CM = 1.6;
const WIDE = 52;
const LEAD = 14;
const BARE = 46;

type Props = { days: Day[]; only?: KindId; fresh: boolean };

/** One line in the water for each day, newest first, with what it brought up. */
export function DayLines({ days, only, fresh }: Props) {
  const deep = Math.max(...days.map((day) => lengthOf(day.catches)));
  return (
    <View style={styles.all}>
      <View style={styles.surface} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.lines}
      >
        {days.map((day, i) => {
          const { day: number, month } = dayText(day.on);
          const words = day.catches.map((one) => `${kindOf(one.kind).name} ${one.cm} cm`);
          return (
            <View
              key={day.on}
              accessible
              role="img"
              // One stop for the keyboard, so arrows can scroll the lines.
              tabIndex={i === 0 ? 0 : undefined}
              aria-label={`${number} ${month}: ${words.join(", ") || "nothing"}`}
              style={styles.day}
            >
              <Text maxFontSizeMultiplier={1} style={styles.number}>
                {number}
              </Text>
              <Text maxFontSizeMultiplier={1} style={styles.month}>
                {month}
              </Text>
              <View style={[styles.water, { height: deep + 12 }]}>
                <View style={[styles.line, { height: day.catches.length ? LEAD : BARE }]} />
                {day.catches.length === 0 && <View style={styles.hook} />}
                {day.catches.map((one, n) => (
                  <Hung
                    key={one.id}
                    one={one}
                    dim={only !== undefined && only !== one.kind}
                    rises={fresh && i === 0 && n === day.catches.length - 1}
                  />
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

function lengthOf(catches: Catch[]) {
  return catches.reduce((sum, one) => sum + one.cm * CM + GAP, catches.length ? LEAD : BARE);
}

const GAP = 5;

/** A fish hung by its mouth. A new one comes up from below. */
function Hung({ one, dim, rises }: { one: Catch; dim: boolean; rises: boolean }) {
  const still = useReducedMotion();
  const up = useSharedValue(rises && !still ? 0 : 1);
  useEffect(() => {
    if (rises && !still) {
      up.set(withDelay(260, withTiming(1, { duration: 620, easing: Easing.out(Easing.cubic) })));
    }
  }, [rises, still, up]);
  const move = useAnimatedStyle(() => ({
    opacity: up.get(),
    transform: [{ translateY: (1 - up.get()) * 90 }],
  }));
  return (
    <Animated.View style={[{ marginBottom: GAP }, move]}>
      <View style={dim && { opacity: 0.16 }}>
        <Fish id={one.kind} long={one.cm * CM} faces="up" />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  all: { marginTop: 18, marginBottom: 6 },
  /** The water line runs on past the last day. */
  surface: {
    position: "absolute",
    top: 46,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: colors.reed,
  },
  lines: { paddingHorizontal: 10 },
  day: { width: WIDE, alignItems: "center" },
  number: {
    ...tight,
    height: 22,
    fontFamily: fonts.strong,
    fontSize: 17,
    lineHeight: 22,
    color: colors.white,
  },
  month: {
    ...tight,
    height: 26,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 17,
    color: colors.onDeep,
  },
  water: { alignItems: "center" },
  line: { width: 1.5, backgroundColor: colors.onDeep },
  hook: {
    width: 10,
    height: 9,
    marginRight: 8.5,
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderColor: colors.onDeep,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },
});
