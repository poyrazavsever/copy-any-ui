import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, duration, ppmAt, show, stuffyTimes } from "./air";
import { Curve } from "./curve";
import type { Room } from "./data";
import { colors, fonts, tight } from "./theme";

/** The air of one room since midnight. Slide along the curve to read any time. */
export function DayPage({ room, now }: { room: Room; now: number }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const today = Math.floor(now);
  const times = stuffyTimes(room.log, today);
  const total = times.reduce((sum, time) => sum + time.to - time.from, 0);
  // It opens on the worst reading of the day.
  const [at, setAt] = useState(() => room.log.reduce((a, b) => (b[1] > a[1] ? b : a))[0]);
  const size = Math.min(44, width * 0.112);
  const somebody = room.stays.some(([from, to]) => at >= from && at <= to);

  return (
    <ScrollView
      alwaysBounceVertical={false}
      style={styles.page}
      contentContainerStyle={[styles.inside, { paddingTop: insets.top + 14 }]}
    >
      <View style={styles.words}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.1 }]}
        >
          {total > 0 ? `Stuffy for\n${duration(total)}` : "Good air\nall day"}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.line}>
          {room.name}, midnight to {clock(today)}
        </Text>
      </View>
      <View style={styles.reading}>
        <Text maxFontSizeMultiplier={1.2} style={styles.value}>
          {show(ppmAt(room.log, at))} ppm
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.line}>
          {clock(at)}, {somebody ? "somebody in" : "nobody in"}
        </Text>
      </View>
      <Curve
        room={room}
        now={today}
        at={at}
        width={width}
        height={Math.max(170, Math.min(300, height * 0.31))}
        onAt={setAt}
      />
      <View style={styles.list}>
        {times.map((time) => (
          <View key={time.from} style={styles.row}>
            <Text maxFontSizeMultiplier={1.3} style={styles.time}>
              {clock(time.from)} to {time.to === today ? "now" : clock(time.to)}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.line}>
              up to {show(time.worst)} ppm
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: colors.day },
  inside: { flexGrow: 1, paddingBottom: 16 },
  words: { gap: 6, paddingHorizontal: 22 },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -0.8, color: colors.ink },
  line: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  reading: {
    flexGrow: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-end",
    justifyContent: "space-between",
    columnGap: 12,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 10,
  },
  value: { ...tight, fontFamily: fonts.strong, fontSize: 24, lineHeight: 30, color: colors.ink },
  list: { paddingHorizontal: 22, paddingTop: 12 },
  row: {
    minHeight: 46,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 12,
  },
  time: { ...tight, fontFamily: fonts.strong, fontSize: 19, lineHeight: 26, color: colors.ink },
});
