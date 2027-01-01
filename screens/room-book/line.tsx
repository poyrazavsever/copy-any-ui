import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";
import { type Booking, DAY, FIRST, span } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  /** Only those of this room. */
  bookings: Booking[];
  start: number | undefined;
  long: number;
  /** The starts that are possible. */
  open: number[];
  onStart: (minute: number) => void;
};

const ALL = DAY.to - DAY.from;

/** The day of one room as a line: lit where it is free, your time as a green block to slide. */
export function DayLine({ bookings, start, long, open, onStart }: Props) {
  const [width, setWidth] = useState(0);
  const x = (minute: number) => ((minute - DAY.from) / ALL) * width;

  /** The possible start closest to the finger. */
  const near = (at: number) => {
    if (!open.length || !width) return;
    const wanted = DAY.from + (at / width) * ALL - long / 2;
    const best = open.reduce((a, b) => (Math.abs(b - wanted) < Math.abs(a - wanted) ? b : a));
    if (best !== start) onStart(best);
  };
  const pan = usePanGesture({
    minDistance: 0,
    onActivate: (event) => {
      "worklet";
      scheduleOnRN(near, event.x);
    },
    onUpdate: (event) => {
      "worklet";
      scheduleOnRN(near, event.x);
    },
  });
  const step = (by: number) => {
    const next = open[open.indexOf(start ?? 0) + by];
    if (next !== undefined) onStart(next);
  };

  return (
    <View>
      <GestureDetector gesture={pan}>
        <View
          role="slider"
          aria-label="Your time"
          aria-valuemin={open[0] ?? DAY.from}
          aria-valuemax={open[open.length - 1] ?? DAY.to}
          aria-valuenow={start ?? DAY.from}
          aria-valuetext={start === undefined ? "Nothing free" : span({ start, end: start + long })}
          accessibilityActions={[
            { name: "increment", label: "Later" },
            { name: "decrement", label: "Earlier" },
          ]}
          onAccessibilityAction={(event) =>
            step(event.nativeEvent.actionName === "increment" ? 1 : -1)
          }
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          style={styles.line}
        >
          <View style={[styles.part, { left: 0, width: x(FIRST), backgroundColor: colors.dusk }]} />
          {bookings
            .filter((one) => one.end > FIRST)
            .map((one) => (
              <View
                key={one.id}
                style={[
                  styles.part,
                  { left: x(one.start), width: x(one.end) - x(one.start) },
                  { backgroundColor: one.mine ? colors.muted : colors.dusk },
                ]}
              />
            ))}
          {start !== undefined && (
            <View style={[styles.yours, { left: x(start), width: x(start + long) - x(start) }]} />
          )}
        </View>
      </GestureDetector>
      <View aria-hidden style={styles.hours}>
        {[8, 10, 12, 14, 16, 18].map((hour) => (
          <Text
            key={hour}
            maxFontSizeMultiplier={1}
            style={[styles.hour, { left: Math.min(width - 24, Math.max(0, x(hour * 60) - 12)) }]}
          >
            {hour}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { height: 64, overflow: "hidden", backgroundColor: colors.apricot, borderRadius: 14 },
  part: { position: "absolute", top: 0, bottom: 0 },
  yours: {
    position: "absolute",
    top: 0,
    bottom: 0,
    backgroundColor: colors.forest,
    borderWidth: 3,
    borderColor: colors.white,
    borderRadius: 12,
  },
  hours: { height: 26 },
  hour: {
    ...tight,
    position: "absolute",
    top: 7,
    width: 24,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.muted,
  },
});
