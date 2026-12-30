import { Image } from "expo-image";
import { ChevronRight, Pause, Play, SkipBack, SkipForward } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MUSICIAN, type RecordInfo } from "./data";
import { Back } from "./parts";
import { colors, fonts, tight } from "./theme";
import { clock, type Song } from "./use-song";
import { Wave } from "./wave";

type Props = { record: RecordInfo; song: Song; onArtist: () => void; onBack: () => void };

/** The photo fills the top; below it the song, its wave and three buttons. */
export function Player({ record, song, onArtist, onBack }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const track = record.tracks[song.track];
  if (!track) return null;

  const Icon = song.playing ? Pause : Play;
  const photo = Math.min(width, height * 0.42, height - insets.bottom - 370);
  const big = Math.min(56, width * 0.138, height * 0.075);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Image source={record.cover} alt="" style={{ width: "100%", height: photo }} />

        <View style={styles.body}>
          <View>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.15}
              style={[styles.title, { fontSize: big, lineHeight: big * 1.02 }]}
            >
              {track.title}
            </Text>
            <Pressable
              role="button"
              aria-label={`${MUSICIAN.first} ${MUSICIAN.last}, ${record.part}`}
              onPress={onArtist}
              style={({ pressed }) => [styles.person, pressed && styles.pressed]}
            >
              <Image source={MUSICIAN.photo} alt="" contentPosition="top" style={styles.face} />
              <View style={styles.who}>
                <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                  {MUSICIAN.first} {MUSICIAN.last}
                </Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.part}>
                  {record.part}
                </Text>
              </View>
              <ChevronRight size={22} color={colors.creamMuted} />
            </Pressable>
          </View>

          <View>
            <Wave
              song={song}
              seconds={track.seconds}
              title={track.title}
              height={Math.max(56, Math.min(96, height * 0.11))}
            />
            <View style={styles.times}>
              <Text maxFontSizeMultiplier={1.3} style={styles.time}>
                {clock(song.at)}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.time}>
                {clock(track.seconds)}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.buttons, { paddingBottom: insets.bottom + 14 }]}>
        <Pressable
          role="button"
          aria-label="Previous song"
          onPress={song.back}
          style={({ pressed }) => [styles.skip, pressed && styles.pressed]}
        >
          <SkipBack size={24} color={colors.cream} fill={colors.cream} />
        </Pressable>
        <Pressable
          role="button"
          aria-label={song.playing ? "Pause" : "Play"}
          onPress={song.toggle}
          style={({ pressed }) => [styles.play, pressed && styles.pressed]}
        >
          <Icon size={28} color={colors.oxblood} fill={colors.oxblood} />
        </Pressable>
        <Pressable
          role="button"
          aria-label="Next song"
          onPress={song.next}
          style={({ pressed }) => [styles.skip, pressed && styles.pressed]}
        >
          <SkipForward size={24} color={colors.cream} fill={colors.cream} />
        </Pressable>
      </View>
      <Back label="Back to the shelf" top={insets.top + 4} onPress={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flexGrow: 1 },
  body: {
    flexGrow: 1,
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
  },
  title: {
    ...tight,
    fontFamily: fonts.title,
    textTransform: "uppercase",
    letterSpacing: -0.6,
    color: colors.cream,
  },
  person: { minHeight: 60, marginTop: 6, flexDirection: "row", alignItems: "center", gap: 12 },
  face: { width: 44, height: 44 },
  who: { flex: 1, gap: 1 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.cream },
  part: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.creamMuted },
  times: { flexDirection: "row", justifyContent: "space-between", paddingTop: 6 },
  time: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    color: colors.creamMuted,
  },
  buttons: { flexDirection: "row", gap: 10, paddingHorizontal: 20 },
  skip: {
    width: 72,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.rust,
  },
  play: {
    flex: 1,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cream,
  },
  pressed: { opacity: 0.7 },
});
