import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { between, type Stay } from "./stay";
import { colors, fonts, tight } from "./theme";

const WEEK = ["M", "T", "W", "T", "F", "S", "S"];
const SPRING = { stiffness: 320, damping: 36, overshootClamping: true };
/** How much of a day the range reaches past the middle of its first and last day. */
const CAP = 0.44;

type Props = {
  month: string;
  days: number;
  /** Weekday of the first day, Monday is 0. */
  starts: number;
  taken: number[];
  stay: Stay;
  onChange: (stay: Stay) => void;
  /** The two ends of the drawn range, counted in days. They glide, `stay` jumps. */
  from: SharedValue<number>;
  to: SharedValue<number>;
  row: number;
};

export function Calendar({ month, days, starts, taken, stay, onChange, from, to, row }: Props) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  /** After the first tap the next one picks the day of leaving. */
  const [leaving, setLeaving] = useState(false);
  const anchor = useSharedValue(1);
  const now = useSharedValue(stay);
  /** 1 while a finger drags and until just after it lifts, so the drag doesn't end as a tap. */
  const dragged = useSharedValue(0);
  const cell = width / 7;
  const rows = Math.ceil((starts + days) / 7);

  useEffect(() => {
    now.set(stay);
    from.set(still ? stay.from : withSpring(stay.from, SPRING));
    to.set(still ? stay.to : withSpring(stay.to, SPRING));
  }, [stay, still, now, from, to]);

  const change = (next: Stay) => {
    setLeaving(false);
    onChange(next);
  };
  const dayAt = (x: number, y: number) => {
    "worklet";
    const column = Math.min(Math.max(Math.floor(x / cell), 0), 6);
    const line = Math.min(Math.max(Math.floor(y / row), 0), rows - 1);
    return Math.min(Math.max(line * 7 + column - starts + 1, 1), days);
  };
  const pan = usePanGesture({
    // Sideways picks nights; straight up and down is left to the page.
    activeOffsetX: [-8, 8],
    onBegin: (event) => {
      "worklet";
      anchor.set(dayAt(event.x, event.y));
    },
    onUpdate: (event) => {
      "worklet";
      dragged.set(1);
      const next = between(anchor.get(), dayAt(event.x, event.y), taken, days);
      const old = now.get();
      if (!next || (next.from === old.from && next.to === old.to)) return;
      now.set(next);
      scheduleOnRN(change, next);
    },
    onDeactivate: () => {
      "worklet";
      dragged.set(withDelay(120, withTiming(0, { duration: 1 })));
    },
  });

  const tap = (day: number) => {
    if (dragged.get() > 0) return;
    const next = leaving && day > stay.from ? between(stay.from, day, taken, days) : null;
    if (next) return change(next);
    const first = between(day, day, taken, days);
    if (!first) return;
    onChange(first);
    setLeaving(true);
  };

  return (
    <View>
      <View aria-hidden style={styles.line}>
        {WEEK.map((letter, index) => {
          const key = `${letter}${index}`;
          return (
            <Text key={key} maxFontSizeMultiplier={1.2} style={styles.letter}>
              {letter}
            </Text>
          );
        })}
      </View>
      <GestureDetector gesture={pan} touchAction="pan-y">
        <View
          role="group"
          aria-label={`${month}. Drag from the day you arrive to the day you leave, or tap both`}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          style={{ height: rows * row }}
        >
          {Array.from({ length: rows }, (_, line) => {
            const key = `line ${line}`;
            return (
              <Fill
                key={key}
                line={line}
                starts={starts}
                cell={cell}
                row={row}
                from={from}
                to={to}
              />
            );
          })}
          {Array.from({ length: days }, (_, index) => {
            const day = index + 1;
            const place = index + starts;
            const inside = day >= stay.from && day <= stay.to;
            const gone = taken.includes(day);
            const says =
              day === stay.from
                ? ", you arrive"
                : day === stay.to
                  ? ", you leave"
                  : inside
                    ? ", you stay"
                    : gone
                      ? ", taken"
                      : "";
            return (
              <Pressable
                key={day}
                role="button"
                aria-label={`${day} ${month}${says}`}
                aria-disabled={gone && !leaving}
                onPress={() => tap(day)}
                style={[
                  styles.day,
                  { left: (place % 7) * cell, top: Math.floor(place / 7) * row },
                  { width: cell, height: row },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.number, gone && styles.gone, inside && styles.inside]}
                >
                  {day}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </GestureDetector>
    </View>
  );
}

type FillProps = {
  line: number;
  starts: number;
  cell: number;
  row: number;
  from: SharedValue<number>;
  to: SharedValue<number>;
};

/** The part of the range that lies in one week. Both ends run on from line to line. */
function Fill({ line, starts, cell, row, from, to }: FillProps) {
  const bar = useAnimatedStyle(() => {
    const start = from.get() - 1 + starts + 0.5 - CAP - line * 7;
    const end = to.get() - 1 + starts + 0.5 + CAP - line * 7;
    const left = Math.min(Math.max(start, 0), 7);
    const right = Math.min(Math.max(end, 0), 7);
    // Round where the stay begins and ends, straight where it goes on in the next week.
    const head = start > 0 ? row / 2 : 4;
    const tail = end < 7 ? row / 2 : 4;
    return {
      opacity: right - left > 0.05 ? 1 : 0,
      left: left * cell,
      width: (right - left) * cell,
      borderTopLeftRadius: head,
      borderBottomLeftRadius: head,
      borderTopRightRadius: tail,
      borderBottomRightRadius: tail,
    };
  });
  return (
    <Animated.View
      aria-hidden
      style={[styles.fill, { top: line * row + 3, height: row - 6 }, bar]}
    />
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: "row" },
  letter: {
    ...tight,
    flex: 1,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: colors.muted,
  },
  day: { position: "absolute", alignItems: "center", justifyContent: "center" },
  number: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.words },
  gone: {
    fontFamily: fonts.body,
    color: colors.taken,
    textDecorationLine: "line-through",
  },
  inside: { fontFamily: fonts.bold, color: colors.onRange, textDecorationLine: "none" },
  fill: { position: "absolute", backgroundColor: colors.range },
});
