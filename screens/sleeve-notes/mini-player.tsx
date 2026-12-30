import { Pause, Play } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Album } from "./data";
import { Seek } from "./seek";
import { colors, fonts, tight } from "./theme";
import { clock, type Song } from "./use-song";

/** How much of the bottom it covers, without the safe area. */
export const PLAYER_ROOM = 92;

type Props = {
  album: Album;
  song: Song;
  /** Goes to the album that is playing. Left out when you are already there. */
  onOpen?: () => void;
};

/** Stands under both pages, so the music is always in reach. */
export function MiniPlayer({ album, song, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const track = album.tracks[song.track];
  if (!track) return null;
  const Icon = song.playing ? Pause : Play;

  return (
    <View style={[styles.player, { paddingBottom: insets.bottom ? insets.bottom - 6 : 4 }]}>
      <Pressable
        role="button"
        aria-label={song.playing ? "Pause" : "Play"}
        onPress={song.toggle}
        style={({ pressed }) => [styles.play, pressed && { opacity: 0.7 }]}
      >
        <Icon size={22} color={colors.lilac} fill={colors.lilac} />
      </Pressable>
      <View style={styles.right}>
        <Pressable
          disabled={!onOpen}
          role={onOpen ? "button" : undefined}
          aria-label={onOpen ? `Open ${album.title}` : undefined}
          onPress={onOpen}
          hitSlop={{ top: 10 }}
          style={styles.words}
        >
          <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.title}>
            {track.title}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.time}>
            {clock(song.at)}
          </Text>
        </Pressable>
        <Seek song={song} seconds={track.seconds} title={track.title} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  player: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingTop: 2,
    paddingHorizontal: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.lilac,
  },
  play: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
  right: { flex: 1, paddingBottom: 2 },
  words: { height: 44, flexDirection: "row", alignItems: "flex-end", gap: 10 },
  title: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  time: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 14,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
