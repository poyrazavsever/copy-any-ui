import { Image } from "expo-image";
import { Pause, Play } from "lucide-react-native";
import { useRef } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RECORDS } from "./data";
import { colors, fonts, tight } from "./theme";
import { clock, type Song } from "./use-song";

const SIDE = 20;
const GAP = 14;

type Props = {
  shown: number;
  playing: number;
  song: Song;
  onShow: (index: number) => void;
  onPlay: (index: number, track: number) => void;
  onPlayer: () => void;
};

/** The records stand side by side; below them the songs of the one you stopped at. */
export function Shelf({ shown, playing, song, onShow, onPlay, onPlayer }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const row = useRef<ScrollViewInstance>(null);
  const size = Math.round(Math.min(width * 0.76, height * 0.36));
  const step = size + GAP;
  const record = RECORDS[shown];
  const now = RECORDS[playing]?.tracks[song.track];
  const Icon = song.playing ? Pause : Play;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 20 }}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: Math.min(64, width * 0.16) }]}
        >
          Night shelf
        </Text>

        <ScrollView
          ref={row}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={step}
          decelerationRate="fast"
          scrollEventThrottle={32}
          // Comes back to the record you left, without a run through the others.
          onLayout={() => row.current?.scrollTo({ x: shown * step, animated: false })}
          onScroll={(event) => {
            const at = Math.round(event.nativeEvent.contentOffset.x / step);
            const next = Math.min(RECORDS.length - 1, Math.max(0, at));
            if (next !== shown) onShow(next);
          }}
          contentContainerStyle={{
            gap: GAP,
            paddingLeft: SIDE,
            // Room for the last record to stand where the first one does.
            paddingRight: width - SIDE - size,
          }}
        >
          {RECORDS.map((one, i) => (
            <Pressable
              key={one.id}
              role="button"
              aria-label={i === shown ? `Play ${one.title}` : `Show ${one.title}`}
              onPress={() =>
                i === shown
                  ? onPlay(i, i === playing ? song.track : 0)
                  : row.current?.scrollTo({ x: i * step, animated: true })
              }
              style={({ pressed }) => pressed && styles.pressed}
            >
              <Image source={one.cover} alt="" style={{ width: size, height: size }} />
            </Pressable>
          ))}
        </ScrollView>

        {record && (
          <View style={styles.songs}>
            <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.record}>
              {record.title}
            </Text>
            <Text maxFontSizeMultiplier={1.4} style={styles.band}>
              {record.band}
            </Text>
            {record.tracks.map((track, i) => {
              const on = shown === playing && i === song.track;
              return (
                <Pressable
                  key={track.title}
                  role="button"
                  aria-label={`Play ${track.title}`}
                  aria-current={on}
                  onPress={() => onPlay(shown, i)}
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                >
                  <Text
                    maxFontSizeMultiplier={1.4}
                    style={[styles.track, on && { fontFamily: fonts.bold, color: colors.cream }]}
                  >
                    {track.title}
                  </Text>
                  <Text maxFontSizeMultiplier={1.4} style={styles.length}>
                    {clock(track.seconds)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <View style={[styles.now, { paddingBottom: insets.bottom }]}>
        <Pressable
          role="button"
          aria-label={`Open the player, ${now?.title}`}
          onPress={onPlayer}
          style={({ pressed }) => [styles.nowText, pressed && styles.pressed]}
        >
          <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.nowTitle}>
            {now?.title}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.nowTime}>
            {clock(song.at)}
          </Text>
        </Pressable>
        <Pressable
          role="button"
          aria-label={song.playing ? "Pause" : "Play"}
          onPress={song.toggle}
          style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
        >
          <Icon size={24} color={colors.oxblood} fill={colors.oxblood} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  title: {
    ...tight,
    fontFamily: fonts.title,
    textTransform: "uppercase",
    letterSpacing: -1,
    paddingHorizontal: SIDE,
    paddingBottom: 14,
    color: colors.cream,
  },
  songs: { paddingHorizontal: SIDE, paddingTop: 14 },
  record: {
    ...tight,
    fontFamily: fonts.title,
    fontSize: 36,
    textTransform: "uppercase",
    letterSpacing: -0.4,
    color: colors.cream,
  },
  band: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    paddingBottom: 12,
    color: colors.creamMuted,
  },
  row: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  track: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 17,
    paddingVertical: 8,
    color: colors.creamMuted,
  },
  length: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    color: colors.creamMuted,
  },
  now: { flexDirection: "row", backgroundColor: colors.cream },
  nowText: {
    flex: 1,
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingLeft: SIDE,
  },
  nowTitle: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.oxblood,
  },
  nowTime: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    color: colors.oxblood,
  },
  toggle: { width: 64, height: 64, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.7 },
});
