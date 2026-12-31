import { StyleSheet, Text, View } from "react-native";
import { clock, DAY, type Entry, endOf, long } from "./data";
import { Mark } from "./parts";
import { day, fonts, things, tight } from "./theme";

const HOURS = [0, 3, 6, 9, 12, 15, 18, 21, 24];
const LINE = 20;

/** Sleep fills the band, feeds stand beside it, nappies lie in the gaps. */
export function Band({ entries, now, height }: { entries: Entry[]; now: number; height: number }) {
  const y = (at: number) => (at / DAY) * height;
  const label = (at: number) => ({ top: y(at) - LINE / 2 });

  return (
    <View role="img" aria-label="Sleep and feeds from six to six" style={[styles.room, { height }]}>
      {HOURS.map((hour) => {
        // The time it is now takes the place of the hour next to it.
        const near = Math.abs(hour * 60 - now) < 50;
        return near ? null : (
          <Text key={hour} maxFontSizeMultiplier={1} style={[styles.hour, label(hour * 60)]}>
            {(hour + 6) % 24}
          </Text>
        );
      })}

      <View style={styles.band}>
        <View style={[styles.past, { height: y(now) }]} />
        {entries.map((entry) => {
          if (entry.kind === "feed") return null;
          if (entry.kind === "nappy")
            return (
              <View key={entry.id} style={[styles.nappy, { top: y(entry.at) - 10 }]}>
                <Mark kind="nappy" size={20} color={things.nappy.strong} />
              </View>
            );
          const tall = y(endOf(entry, now) - entry.at);
          return (
            <View
              key={entry.id}
              style={[styles.sleep, { top: y(entry.at), height: Math.max(tall, 3) }]}
            >
              {tall > 26 && (
                <Text maxFontSizeMultiplier={1} style={styles.slept}>
                  {long(endOf(entry, now) - entry.at)}
                </Text>
              )}
            </View>
          );
        })}
      </View>

      {entries
        .filter((entry) => entry.kind === "feed")
        .map((entry) => (
          <View key={entry.id} style={[styles.feed, label(entry.at + (entry.long ?? 0) / 2)]}>
            <View style={[styles.sip, { height: Math.max(y(entry.long ?? 0), 8) }]} />
            <Text numberOfLines={1} maxFontSizeMultiplier={1} style={styles.fed}>
              {clock(entry.at)} <Text style={styles.side}>{entry.side}</Text>
            </Text>
          </View>
        ))}

      <View style={[styles.now, { top: y(now) - 1 }]} />
      <Text maxFontSizeMultiplier={1} style={[styles.hour, styles.nowWord, label(now)]}>
        {clock(now)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  room: { flexDirection: "row" },
  hour: {
    ...tight,
    position: "absolute",
    left: 0,
    width: 36,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: LINE,
    color: day.quiet,
  },
  band: {
    position: "absolute",
    left: 40,
    width: "42%",
    top: 0,
    bottom: 0,
    borderRadius: 26,
    overflow: "hidden",
    backgroundColor: day.ahead,
  },
  past: { backgroundColor: day.band },
  sleep: {
    position: "absolute",
    left: 0,
    right: 0,
    justifyContent: "center",
    paddingLeft: 16,
    borderRadius: 8,
    backgroundColor: things.sleep.strong,
  },
  slept: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: "#FFFFFF" },
  nappy: { position: "absolute", left: 14 },
  feed: {
    position: "absolute",
    left: "42%",
    right: 0,
    height: LINE,
    marginLeft: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sip: { width: 22, borderRadius: 5, backgroundColor: things.feed.strong },
  fed: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: LINE,
    color: day.ink,
  },
  side: { fontFamily: fonts.body, color: day.quiet },
  now: { position: "absolute", left: 40, width: "42%", height: 2, backgroundColor: day.ink },
  nowWord: { fontFamily: fonts.bold, color: day.ink },
});
