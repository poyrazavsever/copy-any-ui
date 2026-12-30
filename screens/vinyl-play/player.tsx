import { Pause, Play, SkipBack, SkipForward } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RECORD, TRACKS } from "./data";
import { Record, RIM } from "./record";
import { colors, fonts, tight } from "./theme";
import { clock, type Song } from "./use-song";

/** The record hangs off the right edge, under your thumb; everything to read is on the left. */
export function Player({ song, onLyrics }: { song: Song; onLyrics: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const track = TRACKS[song.track];
  if (!track) return null;

  const size = Math.round(Math.min(width * 1.24, height * 0.55));
  const left = Math.round(width - size * 0.6 - RIM);
  const big = Math.min(50, width * 0.118, height * 0.062);

  return (
    <ScrollView
      contentContainerStyle={[
        styles.page,
        { paddingTop: insets.top + 4, paddingBottom: insets.bottom + 16 },
      ]}
    >
      <View style={{ height: size + RIM * 2, marginRight: -size, marginLeft: left }}>
        <Record size={size} song={song} seconds={track.seconds} title={track.title} />
      </View>

      <View style={styles.words}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.2}
          style={[styles.title, { fontSize: big, lineHeight: big * 1.06 }]}
        >
          {track.title}
        </Text>
        <View style={styles.under}>
          <Text maxFontSizeMultiplier={1.4} style={styles.band}>
            {RECORD.band}
          </Text>
          <Text maxFontSizeMultiplier={1.4} style={styles.time}>
            {clock(song.at)} / {clock(track.seconds)}
          </Text>
        </View>
      </View>

      <View style={styles.buttons}>
        <Pressable
          role="button"
          aria-label={song.playing ? "Pause" : "Play"}
          onPress={song.toggle}
          style={({ pressed }) => [styles.play, pressed && styles.pressed]}
        >
          {song.playing ? (
            <Pause size={26} color={colors.onCobalt} fill={colors.onCobalt} />
          ) : (
            <Play size={26} color={colors.onCobalt} fill={colors.onCobalt} />
          )}
        </Pressable>
        <Pressable
          role="button"
          aria-label="Previous song"
          onPress={song.back}
          style={({ pressed }) => [styles.skip, pressed && styles.pressed]}
        >
          <SkipBack size={24} color={colors.ink} fill={colors.ink} />
        </Pressable>
        <Pressable
          role="button"
          aria-label="Next song"
          onPress={song.next}
          style={({ pressed }) => [styles.skip, pressed && styles.pressed]}
        >
          <SkipForward size={24} color={colors.ink} fill={colors.ink} />
        </Pressable>
        <Pressable
          role="button"
          onPress={onLyrics}
          style={({ pressed }) => [styles.lyrics, pressed && styles.pressed]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.lyricsText}>
            Lyrics
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: "space-between", gap: 14 },
  words: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, gap: 8 },
  title: { ...tight, fontFamily: fonts.title, letterSpacing: -1, color: colors.ink },
  under: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 8 },
  band: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.muted },
  time: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  buttons: { flexDirection: "row", alignItems: "center", paddingHorizontal: 24, gap: 6 },
  play: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    backgroundColor: colors.cobalt,
  },
  skip: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  lyrics: {
    height: 48,
    justifyContent: "center",
    marginLeft: "auto",
    paddingHorizontal: 22,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  lyricsText: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  pressed: { opacity: 0.6 },
});
