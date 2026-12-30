import { ArrowLeft } from "lucide-react-native";
import { useCallback, useEffect } from "react";
import { BackHandler, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedRef,
  useAnimatedStyle,
  useReducedMotion,
  useScrollOffset,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Art, GROUND } from "./art";
import type { Album } from "./data";
import { PLAYER_ROOM } from "./mini-player";
import { colors, fonts, tight } from "./theme";
import { Tracks } from "./tracks";
import type { Song } from "./use-song";

export type Box = { x: number; y: number; width: number; height: number };

const GROW = { duration: 460, easing: Easing.bezier(0.3, 0, 0.1, 1) };

type Props = {
  album: Album;
  from: Box | null;
  /** The song that is on, when it is one of these. */
  track?: number;
  song: Song;
  kept: string[];
  onPlay: (track: number) => void;
  onKeep: (id: string) => void;
  onClosed: () => void;
};

/** One album: the sleeve, its story in large text, and the songs. */
export function AlbumPage(props: Props) {
  const { album, from, track, song, kept, onPlay, onKeep, onClosed } = props;
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const tall = Math.min(width * 0.98, height * 0.44);
  const grown = useSharedValue(still ? 1 : 0);
  const scroll = useAnimatedRef<Animated.ScrollView>();
  const gone = useScrollOffset(scroll);

  useEffect(() => {
    if (!still) grown.set(withTiming(1, GROW));
  }, [still, grown]);

  const close = useCallback(() => {
    if (still) {
      onClosed();
      return;
    }
    grown.set(
      withTiming(0, { ...GROW, duration: 380 }, (finished) => {
        if (finished) scheduleOnRN(onClosed);
      }),
    );
  }, [still, grown, onClosed]);

  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      close();
      return true;
    });
    return () => listener.remove();
  }, [close]);

  // The sleeve travels between its card and the top of the page, wherever the page is scrolled to.
  const sleeve = useAnimatedStyle(() => {
    const t = grown.get();
    if (!from) return { left: 0, top: 0, width, height: tall, borderRadius: 0, opacity: t };
    return {
      left: interpolate(t, [0, 1], [from.x, 0]),
      top: interpolate(t, [0, 1], [from.y + gone.get(), 0]),
      width: interpolate(t, [0, 1], [from.width, width]),
      height: interpolate(t, [0, 1], [from.height, tall]),
      borderRadius: interpolate(t, [0, 1], [24, 0]),
    };
  });
  const ground = useAnimatedStyle(() => ({
    opacity: interpolate(grown.get(), [0, 0.45], [0, 1], "clamp"),
  }));
  // Once the sleeve has scrolled away, the arrow gets a plain strip to stand on.
  const strip = useAnimatedStyle(() => ({
    opacity:
      interpolate(grown.get(), [0.9, 1], [0, 1], "clamp") *
      interpolate(gone.get(), [tall - 90, tall - 50], [0, 1], "clamp"),
  }));
  const words = useAnimatedStyle(() => ({
    opacity: interpolate(grown.get(), [0.55, 1], [0, 1], "clamp"),
    transform: [{ translateY: interpolate(grown.get(), [0.55, 1], [20, 0], "clamp") }],
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.ground, ground]} />
      <Animated.ScrollView
        ref={scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + PLAYER_ROOM + 24 }}
      >
        <View style={{ height: tall }} />
        <Animated.View style={[styles.words, words]}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.2}
            style={[styles.title, { fontSize: Math.min(46, width * 0.115) }]}
          >
            {album.title}
          </Text>
          <Text maxFontSizeMultiplier={1.4} style={styles.band}>
            {album.band}, {album.year}
          </Text>
          <View style={styles.story}>
            {album.story.map((part) => (
              <Text key={part} style={styles.part}>
                {part}
              </Text>
            ))}
          </View>
          <Tracks
            album={album}
            track={track}
            song={song}
            kept={kept}
            onPlay={onPlay}
            onKeep={onKeep}
          />
        </Animated.View>
        <Animated.View style={[styles.sleeve, { backgroundColor: GROUND[album.art] }, sleeve]}>
          <Art name={album.art} />
        </Animated.View>
      </Animated.ScrollView>
      <Animated.View style={[styles.strip, { height: insets.top + 56 }, strip]} />
      <Animated.View style={[styles.backPlace, { top: insets.top + 4 }, ground]}>
        <Pressable
          role="button"
          aria-label="Back to all records"
          onPress={close}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}
        >
          <ArrowLeft size={24} color={colors.paper} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  ground: { backgroundColor: colors.paper },
  sleeve: { position: "absolute", overflow: "hidden" },
  strip: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    pointerEvents: "none",
    backgroundColor: colors.paper,
  },
  backPlace: { position: "absolute", left: 16 },
  back: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
  words: { paddingHorizontal: 24, paddingTop: 24 },
  title: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.6, color: colors.ink },
  band: { ...tight, fontFamily: fonts.medium, fontSize: 17, marginTop: 4, color: colors.muted },
  story: { gap: 18, paddingTop: 24, paddingBottom: 28 },
  part: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 21,
    lineHeight: 32,
    letterSpacing: -0.3,
    color: colors.ink,
  },
});
