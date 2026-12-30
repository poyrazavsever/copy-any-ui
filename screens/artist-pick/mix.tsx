import { ArrowLeft, Pause, Play, SkipBack, SkipForward } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Track } from "./data";
import { Portrait } from "./portrait";
import { Seek } from "./seek";
import { colors, fonts, tight } from "./theme";
import { clock, type Song } from "./use-song";

const SIDE = 20;
const GAP = 12;

/** The mix of three: whoever is singing is large, the other two wait beside them. */
export function Mix({ tracks, song, onBack }: { tracks: Track[]; song: Song; onBack: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const now = tracks[song.track];
  if (!now) return null;

  const people = tracks.slice(0, 3).map((track) => track.artist);
  // The large shape is as wide as it is tall, so a circle stays a circle.
  const tall = Math.min((2 * (width - SIDE * 2) - GAP) / 3, height * 0.34);
  const small = (tall - GAP) / 2;
  const Icon = song.playing ? Pause : Play;

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + 24 }}
      >
        <View style={styles.bar}>
          <Pressable
            role="button"
            aria-label="Back to the artists"
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          >
            <ArrowLeft size={24} color={colors.ink} />
          </Pressable>
          <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.barTitle}>
            Your mix
          </Text>
        </View>

        <View style={styles.cover}>
          <Portrait artist={now.artist} width={tall} height={tall} on />
          <View style={{ gap: GAP }}>
            {people
              .filter((one) => one.id !== now.artist.id)
              .map((one) => (
                <Pressable
                  key={one.id}
                  role="button"
                  aria-label={`Play ${one.name}`}
                  onPress={() => song.open(people.indexOf(one))}
                  style={({ pressed }) => pressed && styles.pressed}
                >
                  <Portrait artist={one} width={small} height={small} on={false} />
                </Pressable>
              ))}
          </View>
        </View>

        <View style={styles.now}>
          <Text
            maxFontSizeMultiplier={1.2}
            style={[styles.title, { fontSize: Math.min(36, width * 0.086) }]}
          >
            {now.title}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.artist}>
            {now.artist.name}
          </Text>
          <Seek song={song} seconds={now.seconds} title={now.title} />
          <View style={styles.controls}>
            <Text maxFontSizeMultiplier={1.3} style={styles.time}>
              {clock(song.at)}
            </Text>
            <Control label="Previous song" onPress={song.back}>
              <SkipBack size={26} color={colors.ink} fill={colors.ink} />
            </Control>
            <Pressable
              role="button"
              aria-label={song.playing ? "Pause" : "Play"}
              onPress={song.toggle}
              style={({ pressed }) => [styles.play, pressed && styles.pressed]}
            >
              <Icon size={28} color={colors.ink} fill={colors.ink} />
            </Pressable>
            <Control label="Next song" onPress={song.next}>
              <SkipForward size={26} color={colors.ink} fill={colors.ink} />
            </Control>
            <Text maxFontSizeMultiplier={1.3} style={[styles.time, styles.end]}>
              {clock(now.seconds)}
            </Text>
          </View>
        </View>

        <View style={styles.list}>
          {tracks.map((track, i) => {
            const on = i === song.track;
            return (
              <Pressable
                key={track.title}
                role="button"
                aria-label={`${track.title}, ${track.artist.name}`}
                aria-current={on}
                onPress={() => song.open(i)}
                style={({ pressed }) => [styles.row, on && styles.rowOn, pressed && styles.pressed]}
              >
                <View style={styles.rowText}>
                  <Text maxFontSizeMultiplier={1.4} style={styles.rowTitle}>
                    {track.title}
                  </Text>
                  <Text maxFontSizeMultiplier={1.4} style={styles.rowArtist}>
                    {track.artist.name}
                  </Text>
                </View>
                <Text maxFontSizeMultiplier={1.4} style={styles.rowArtist}>
                  {clock(track.seconds)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

type ControlProps = { label: string; onPress: () => void; children: ReactNode };

function Control({ label, onPress, children }: ControlProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.control, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.mist },
  bar: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10 },
  back: { width: 44, height: 48, alignItems: "center", justifyContent: "center" },
  barTitle: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: colors.ink },
  cover: { flexDirection: "row", gap: GAP, paddingHorizontal: SIDE, paddingTop: 8 },
  now: { paddingHorizontal: SIDE, paddingTop: 20 },
  title: { ...tight, fontFamily: fonts.bold, letterSpacing: -1, color: colors.ink },
  artist: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 18,
    color: colors.muted,
    marginTop: 2,
    marginBottom: 6,
  },
  controls: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  time: {
    ...tight,
    minWidth: 48,
    fontFamily: fonts.body,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  end: { textAlign: "right" },
  control: { width: 46, height: 52, alignItems: "center", justifyContent: "center" },
  play: {
    width: 84,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.lemon,
  },
  list: { paddingTop: 20, paddingHorizontal: SIDE - 12 },
  row: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  rowOn: { backgroundColor: colors.white },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  rowArtist: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  pressed: { opacity: 0.6 },
});
