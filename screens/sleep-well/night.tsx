import { useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { clock, LAST_NIGHT, length, stretches } from "./data";
import { colors, fonts, tight } from "./theme";

const { asleep, up, wakes } = LAST_NIGHT;
/** The night gets lighter towards the morning. */
const SHADES = [colors.ink, colors.inkMid, colors.sleep];
/** Corner size where a wake cuts the night; its two ends are fully round. */
const CUT = 16;
const LINE = 24;
const ROOM = 18;

/** Last night from top to bottom, true to time: gaps are the minutes awake. */
export function NightShape() {
  const { width: screen, height: tall } = useWindowDimensions();
  const [height, setHeight] = useState(Math.round(tall * 0.45));
  const wide = Math.min(150, screen * 0.33, screen - 218);
  const down = (minute: number) => ((minute - asleep) / (up - asleep)) * height;

  return (
    <View style={styles.room}>
      {/* Laid over the free room, so the drawing never holds the room open. */}
      <View style={styles.night} onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>
        <View style={{ width: wide, height }}>
          {stretches().map(({ from, to }, i, all) => {
            const start = i === 0 ? wide / 2 : CUT;
            const end = i === all.length - 1 ? wide / 2 : CUT;
            return (
              <View
                key={from}
                style={[
                  styles.stretch,
                  { top: down(from), height: down(to) - down(from) },
                  { borderTopLeftRadius: start, borderTopRightRadius: start },
                  { borderBottomLeftRadius: end, borderBottomRightRadius: end },
                  { backgroundColor: SHADES[i % SHADES.length] },
                ]}
              >
                <Text maxFontSizeMultiplier={1.2} style={styles.long}>
                  {length(to - from)}
                </Text>
              </View>
            );
          })}
        </View>
        <View style={[styles.times, { height }]}>
          <Time at={asleep} word="asleep" top={0} />
          {wakes.map(({ at, minutes }) => (
            <Time
              key={at}
              at={at}
              word={`awake ${minutes} min`}
              top={down(at + minutes / 2) - LINE / 2}
            />
          ))}
          <Time at={up} word="up" top={height - LINE} />
        </View>
      </View>
    </View>
  );
}

function Time({ at, word, top }: { at: number; word: string; top: number }) {
  return (
    <Text maxFontSizeMultiplier={1.15} style={[styles.time, { top }]}>
      <Text style={styles.clock}>{clock(at)}</Text> {word}
    </Text>
  );
}

const styles = StyleSheet.create({
  room: { flexGrow: 1, minHeight: 206 },
  night: {
    position: "absolute",
    top: ROOM,
    bottom: ROOM,
    left: 0,
    right: 0,
    flexDirection: "row",
    gap: 18,
  },
  stretch: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  long: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: LINE,
    color: colors.morning,
  },
  times: { flex: 1 },
  time: {
    ...tight,
    position: "absolute",
    left: 0,
    right: 0,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: LINE,
    color: colors.inkSoft,
  },
  clock: { fontFamily: fonts.bold, fontVariant: ["tabular-nums"], color: colors.ink },
});
