import { useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { DAYS, hours, type Moment, OPEN, SHUT, type Span } from "./data";
import { Handle } from "./handle";
import { colors, fonts, tight } from "./theme";

type Props = { width: number; height: number; span: Span; onSpan: (span: Span) => void };

const AXIS = 30;
const HEAD = 46;
const LOW = 24;

/** Days side by side, opening hours from top to bottom. What you hire is one filled piece of it. */
export function Week({ width, height, span, onSpan }: Props) {
  // The web tells the place of a finger when it comes down, not when it has pressed.
  const finger = useRef({ x: 0, y: 0 });
  const column = (width - AXIS) / DAYS.length;
  const row = (height - HEAD - LOW) / (SHUT - OPEN);
  const { from, to } = span;

  const shift = (end: "from" | "to", moment: Moment) => {
    const next = { ...span, [end]: moment };
    if (hours(next) >= 1) onSpan(next);
  };
  /** A tap moves the end that is closer to it. */
  const tap = (moment: Moment) => {
    const far = (one: Moment) =>
      Math.hypot((one.day - moment.day) * column, (one.hour - moment.hour) * row);
    shift(far(from) < far(to) ? "from" : "to", moment);
  };

  return (
    <View style={{ width, height }}>
      {[OPEN, 12, 16, SHUT].map((hour) => (
        <View
          key={hour}
          aria-hidden
          style={[styles.hour, { top: HEAD + (hour - OPEN) * row - 10 }]}
        >
          <Text maxFontSizeMultiplier={1} style={styles.hourWord}>
            {hour}
          </Text>
          <View style={styles.rule} />
        </View>
      ))}
      {DAYS.map(({ short, date }, day) => {
        const inside = day >= from.day && day <= to.day;
        const begin = day === from.day ? from.hour : OPEN;
        const end = day === to.day ? to.hour : SHUT;
        return (
          <View key={date} style={[styles.day, { left: AXIS + day * column, width: column }]}>
            <Text maxFontSizeMultiplier={1} style={styles.short}>
              {short}
            </Text>
            <Text maxFontSizeMultiplier={1} style={styles.date}>
              {date}
            </Text>
            {inside && (
              <View
                style={[
                  styles.fill,
                  { top: HEAD + (begin - OPEN) * row, height: (end - begin) * row },
                ]}
              />
            )}
          </View>
        );
      })}
      <Pressable
        role="button"
        aria-label="Move the closer end here"
        style={styles.touch}
        onPressIn={({ nativeEvent: { locationX, locationY } }) => {
          finger.current = { x: locationX, y: locationY };
        }}
        onPress={() => {
          const day = Math.floor(finger.current.x / column);
          const hour = OPEN + Math.round(finger.current.y / row);
          tap({
            day: Math.min(DAYS.length - 1, Math.max(0, day)),
            hour: Math.min(SHUT, Math.max(OPEN, hour)),
          });
        }}
      />
      {(["from", "to"] as const).map((end) => (
        <Handle
          key={end}
          name={end === "from" ? "Pick up" : "Return"}
          moment={span[end]}
          column={column}
          row={row}
          left={AXIS}
          top={HEAD}
          solid={end === "from"}
          onMove={(moment) => shift(end, moment)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  hour: {
    position: "absolute",
    right: 0,
    left: 0,
    height: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  hourWord: {
    ...tight,
    width: AXIS,
    fontFamily: fonts.body,
    fontSize: 14,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  rule: { flex: 1, height: 1, backgroundColor: colors.line },
  day: { position: "absolute", top: 0, bottom: LOW, alignItems: "center" },
  short: { ...tight, fontFamily: fonts.body, fontSize: 13, lineHeight: 17, color: colors.muted },
  date: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 21, color: colors.ink },
  // A hair wider than its column, so the days read as one piece.
  fill: { position: "absolute", right: -0.5, left: -0.5, backgroundColor: colors.fresh },
  touch: { position: "absolute", top: HEAD, right: 0, bottom: LOW, left: AXIS },
});
