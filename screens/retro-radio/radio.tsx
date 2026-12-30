import { Pause, Play } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { STATIONS, type Station } from "./data";
import { Dial } from "./dial";
import { Sleeve } from "./sleeve";
import { colors, fonts, tight } from "./theme";
import type { Song } from "./use-song";

const PLACES = STATIONS.map((station) => station.at);
const ORDER = STATIONS.map((_, i) => i);

type Props = { index: number; song: Song; onTune: (index: number) => void; onSleeve: () => void };

/** The sleeve of whatever is on, and the dial. Turning the dial pulls the sleeves past. */
export function Radio({ index, song, onTune, onSleeve }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const station = STATIONS[index];
  const tuned = useSharedValue(station?.at ?? 0);
  if (!station) return null;

  const Icon = song.playing ? Pause : Play;
  // On a short phone the picture gives way, so the song and the dial always fit.
  const art = Math.min(width + insets.top * 0.4, height * 0.52, height - insets.bottom - 326);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Pressable
          role="button"
          aria-label={`Open the record ${station.record.title}`}
          onPress={onSleeve}
          style={{ height: art, overflow: "hidden" }}
        >
          {STATIONS.map((one, i) => (
            <Slide key={one.id} station={one} index={i} width={width} tuned={tuned} />
          ))}
        </Pressable>

        <View style={styles.words}>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.2}
            style={[styles.name, { fontSize: Math.min(44, width * 0.108) }]}
          >
            {station.name}
          </Text>
          <View style={styles.on}>
            <Pressable
              role="button"
              aria-label={song.playing ? "Pause" : "Play"}
              onPress={song.toggle}
              style={({ pressed }) => [styles.play, pressed && styles.pressed]}
            >
              <Icon size={26} color={colors.brown} fill={colors.brown} />
            </Pressable>
            <View style={styles.song}>
              <Text maxFontSizeMultiplier={1.3} style={styles.title}>
                {station.record.tracks[song.track]?.title}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.band}>
                {station.record.band}
              </Text>
            </View>
            <Pressable
              role="button"
              onPress={onSleeve}
              style={({ pressed }) => [styles.open, pressed && styles.pressed]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.openText}>
                Record
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <View style={{ backgroundColor: colors.cream, paddingBottom: insets.bottom }}>
        <Dial width={width} index={index} tuned={tuned} onTune={onTune} />
      </View>
    </View>
  );
}

type SlideProps = { station: Station; index: number; width: number; tuned: SharedValue<number> };

function Slide({ station, index, width, tuned }: SlideProps) {
  const move = useAnimatedStyle(() => ({
    transform: [{ translateX: (index - interpolate(tuned.get(), PLACES, ORDER, "clamp")) * width }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, move]}>
      <Sleeve name={station.record.sleeve} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.brown },
  scroll: { flexGrow: 1 },
  words: {
    flexGrow: 1,
    justifyContent: "center",
    gap: 18,
    paddingHorizontal: 24,
    paddingVertical: 18,
  },
  name: { ...tight, fontFamily: fonts.title, color: colors.cream },
  on: { flexDirection: "row", alignItems: "center", gap: 12 },
  play: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.orange,
  },
  song: { flex: 1, gap: 2 },
  title: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.cream },
  band: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.onBrownMuted },
  open: {
    height: 46,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: colors.onBrownMuted,
  },
  openText: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.cream },
  pressed: { opacity: 0.65 },
});
