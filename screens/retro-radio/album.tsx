import { ArrowLeft, Pause, Play } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Station } from "./data";
import { Disc } from "./disc";
import { Seek } from "./seek";
import { Sleeve } from "./sleeve";
import { colors, fonts, tight } from "./theme";
import { clock, type Song } from "./use-song";

type Props = { station: Station; song: Song; onBack: () => void };

/** The record the station is playing: its sleeve, its songs, and where the needle is. */
export function Album({ station, song, onBack }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { record } = station;
  const now = record.tracks[song.track];
  if (!now) return null;

  const Icon = song.playing ? Pause : Play;
  const size = Math.min(width * 0.68, height * 0.34);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 16 }}>
        <View style={styles.bar}>
          <Pressable
            role="button"
            aria-label="Back to the radio"
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          >
            <ArrowLeft size={24} color={colors.brown} />
          </Pressable>
          <Text maxFontSizeMultiplier={1.3} style={styles.barTitle}>
            {station.name}
          </Text>
        </View>

        {/* The sleeve comes in from the edge of the screen, the record out of the sleeve. */}
        <View style={{ height: size }}>
          <View style={[styles.disc, { left: size * 0.5, top: size * 0.03 }]}>
            <Disc size={size * 0.94} playing={song.playing} />
          </View>
          <View style={{ width: size, height: size, overflow: "hidden" }}>
            <Sleeve name={record.sleeve} />
          </View>
        </View>

        <View style={styles.words}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.2}
            style={[styles.title, { fontSize: Math.min(36, width * 0.09) }]}
          >
            {record.title}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.band}>
            {record.band}, {record.year}
          </Text>
        </View>

        {record.tracks.map((track, i) => {
          const on = i === song.track;
          return (
            <Pressable
              key={track.title}
              role="button"
              aria-label={`Play ${track.title}`}
              aria-current={on}
              onPress={() => song.open(i)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={[styles.stripe, on && { backgroundColor: colors.orange }]} />
              <Text
                maxFontSizeMultiplier={1.4}
                style={[styles.track, on && { fontFamily: fonts.bold }]}
              >
                {track.title}
              </Text>
              <Text maxFontSizeMultiplier={1.4} style={styles.length}>
                {clock(track.seconds)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          role="button"
          aria-label={song.playing ? "Pause" : "Play"}
          onPress={song.toggle}
          style={({ pressed }) => [styles.play, pressed && styles.pressed]}
        >
          <Icon size={24} color={colors.brown} fill={colors.brown} />
        </Pressable>
        <View style={styles.now}>
          <View style={styles.nowRow}>
            <Text maxFontSizeMultiplier={1.3} style={styles.nowTitle}>
              {now.title}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.time}>
              {clock(song.at)}
            </Text>
          </View>
          <Seek song={song} seconds={now.seconds} title={now.title} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  bar: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 12 },
  back: { width: 44, height: 52, alignItems: "center", justifyContent: "center" },
  barTitle: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.brown },
  disc: { position: "absolute" },
  words: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 10, gap: 4 },
  title: { ...tight, fontFamily: fonts.title, color: colors.brown },
  band: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.muted },
  row: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: 18, paddingRight: 24 },
  stripe: { width: 6, height: 28 },
  track: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 18,
    paddingVertical: 8,
    color: colors.brown,
  },
  length: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    paddingHorizontal: 24,
    paddingTop: 16,
    backgroundColor: colors.brown,
  },
  play: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.orange,
  },
  now: { flex: 1 },
  nowRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  nowTitle: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 17, color: colors.cream },
  time: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    color: colors.onBrownMuted,
  },
  pressed: { opacity: 0.65 },
});
