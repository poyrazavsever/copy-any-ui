import { LinearGradient } from "expo-linear-gradient";
import { ArrowLeft, Pause, Play } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Line, lineAt, TRACKS } from "./data";
import { Seek } from "./seek";
import { colors, fonts, tight } from "./theme";
import { clock, type Song } from "./use-song";

/** The words of the song. The line being sung is large; tap another line to go there. */
export function Lyrics({ song, onBack }: { song: Song; onBack: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const list = useRef<ScrollViewInstance>(null);
  const settled = useRef(false);
  const [tops, setTops] = useState<Record<string, number>>({});
  const [room, setRoom] = useState(0);
  const track = TRACKS[song.track];
  const current = lineAt(track?.lines ?? [], song.at);
  const top = tops[`${track?.id}-${current}`];
  const big = Math.min(42, width * 0.104, height * 0.058);

  // Keeps the current line a third of the way down.
  useEffect(() => {
    if (top === undefined || !room) return;
    list.current?.scrollTo({
      y: Math.max(0, top - room * 0.3),
      animated: settled.current && !still,
    });
    settled.current = true;
  }, [top, room, still]);

  if (!track) return null;

  return (
    <View style={[styles.page, { paddingTop: insets.top, paddingBottom: insets.bottom + 8 }]}>
      <View style={styles.bar}>
        <Pressable
          role="button"
          aria-label="Back to the record"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <ArrowLeft size={24} color={colors.onNight} />
        </Pressable>
        <Text role="heading" numberOfLines={1} maxFontSizeMultiplier={1.3} style={styles.title}>
          {track.title}
        </Text>
      </View>

      <View style={styles.list} onLayout={(event) => setRoom(event.nativeEvent.layout.height)}>
        <ScrollView
          ref={list}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 24, paddingBottom: room * 0.6 }}
        >
          {track.lines.map((line, i) => (
            <Words
              key={`${track.id}-${line.at}`}
              line={line}
              size={big}
              on={i === current}
              onPress={() => song.seek(line.at)}
              onTop={(y) => setTops((all) => ({ ...all, [`${track.id}-${i}`]: y }))}
            />
          ))}
        </ScrollView>
        <LinearGradient
          colors={[colors.night, colors.nightClear]}
          style={[styles.fade, { top: 0 }]}
        />
        <LinearGradient
          colors={[colors.nightClear, colors.night]}
          style={[styles.fade, { bottom: 0 }]}
        />
      </View>

      <View style={styles.foot}>
        <Seek song={song} seconds={track.seconds} title={track.title} />
        <View style={styles.row}>
          <Text maxFontSizeMultiplier={1.4} style={styles.time}>
            {clock(song.at)}
          </Text>
          <Pressable
            role="button"
            aria-label={song.playing ? "Pause" : "Play"}
            onPress={song.toggle}
            style={({ pressed }) => [styles.play, pressed && styles.pressed]}
          >
            {song.playing ? (
              <Pause size={24} color={colors.night} fill={colors.night} />
            ) : (
              <Play size={24} color={colors.night} fill={colors.night} />
            )}
          </Pressable>
          <Text maxFontSizeMultiplier={1.4} style={[styles.time, { textAlign: "right" }]}>
            {clock(track.seconds)}
          </Text>
        </View>
      </View>
    </View>
  );
}

type WordsProps = {
  line: Line;
  size: number;
  on: boolean;
  onPress: () => void;
  onTop: (y: number) => void;
};

/** Laid out at full size and drawn smaller while it waits, so nothing around it moves. */
function Words({ line, size, on, onPress, onTop }: WordsProps) {
  const still = useReducedMotion();
  const grow = useAnimatedStyle(() => {
    const to = on ? 1 : 0.62;
    return { transform: [{ scale: still ? to : withTiming(to, { duration: 380 }) }] };
  });
  return (
    <Pressable
      role="button"
      aria-current={on}
      onPress={onPress}
      onLayout={(event) => onTop(event.nativeEvent.layout.y)}
      style={styles.line}
    >
      <Animated.View style={[styles.grow, grow]}>
        <Text
          maxFontSizeMultiplier={1.2}
          style={[
            styles.words,
            { fontSize: size, lineHeight: size * 1.1 },
            { color: on ? colors.onNight : colors.onNightMuted },
          ]}
        >
          {line.words}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  bar: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14 },
  back: { width: 44, height: 48, alignItems: "center", justifyContent: "center" },
  title: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 17, color: colors.onNight },
  list: { flex: 1 },
  fade: { position: "absolute", left: 0, right: 0, height: 36, pointerEvents: "none" },
  line: { minHeight: 48, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 6 },
  grow: { transformOrigin: "left center" },
  words: { ...tight, fontFamily: fonts.title, letterSpacing: -0.6 },
  foot: { paddingHorizontal: 24, paddingTop: 6 },
  row: { flexDirection: "row", alignItems: "center" },
  time: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    color: colors.onNightMuted,
  },
  play: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.onNight,
  },
  pressed: { opacity: 0.6 },
});
