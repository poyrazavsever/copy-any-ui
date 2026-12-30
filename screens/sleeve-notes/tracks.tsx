import { Bookmark, Pause, Play } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { type Album, songId } from "./data";
import { colors, fonts, tight } from "./theme";
import { clock, type Song } from "./use-song";

type Props = {
  album: Album;
  track?: number;
  song: Song;
  kept: string[];
  onPlay: (track: number) => void;
  onKeep: (id: string) => void;
};

/** The songs of one album: tap to play or pause, and a bookmark to keep the ones you like. */
export function Tracks({ album, track, song, kept, onPlay, onKeep }: Props) {
  return (
    <View>
      {album.tracks.map((one, i) => {
        const on = i === track;
        const id = songId(album.id, i);
        const saved = kept.includes(id);
        const Icon = on && song.playing ? Pause : Play;
        return (
          <View key={one.title} style={styles.row}>
            <Pressable
              role="button"
              aria-label={`${on && song.playing ? "Pause" : "Play"} ${one.title}`}
              onPress={() => (on ? song.toggle() : onPlay(i))}
              style={({ pressed }) => [styles.song, pressed && { opacity: 0.6 }]}
            >
              <View style={[styles.play, on && { backgroundColor: colors.lilac }]}>
                <Icon size={17} color={colors.ink} fill={colors.ink} />
              </View>
              <Text maxFontSizeMultiplier={1.4} style={styles.name}>
                {one.title}
              </Text>
              <Text maxFontSizeMultiplier={1.4} style={styles.length}>
                {clock(one.seconds)}
              </Text>
            </Pressable>
            <Pressable
              role="checkbox"
              aria-checked={saved}
              aria-label={`Keep ${one.title}`}
              onPress={() => onKeep(id)}
              style={({ pressed }) => [styles.keep, pressed && { opacity: 0.6 }]}
            >
              <Bookmark size={22} color={colors.ink} fill={saved ? colors.ink : "transparent"} />
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: colors.line,
    marginRight: -12,
  },
  song: { flex: 1, minHeight: 66, flexDirection: "row", alignItems: "center", gap: 14 },
  play: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.pistachio,
  },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 17,
    paddingVertical: 10,
    color: colors.ink,
  },
  length: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  keep: { width: 46, height: 48, alignItems: "center", justifyContent: "center" },
});
