import { Image } from "expo-image";
import { ChevronLeft, Delete, Pause, Play } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, find } from "./data";
import { IconButton } from "./parts";
import { fonts, type Paint, tight } from "./theme";

type Props = {
  /** What is typed: nothing, one digit or the whole number. */
  typed: string;
  paint: Paint;
  at: number;
  playing: boolean;
  onType: (typed: string) => void;
  onPlay: () => void;
  onPicture: (number: string) => void;
  onBack: () => void;
};

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** The pad of an old audio guide: type what stands on the wall and it starts to talk. */
export function Listen(props: Props) {
  const { typed, paint, at, playing, onType, onPlay, onPicture, onBack } = props;
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const painting = find(typed)?.painting;
  const key = Math.max(48, Math.min(76, height * 0.084));
  const big = Math.min(128, height * 0.15);
  const press = (digit: string) => onType(typed.length < 2 ? typed + digit : digit);
  const hint =
    typed.length < 2
      ? "The number is on the wall, next to the picture."
      : `There is no number ${typed} in this museum.`;

  return (
    <ScrollView
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: insets.top, paddingBottom: insets.bottom + 12 },
      ]}
    >
      <View style={styles.bar}>
        <IconButton icon={ChevronLeft} label="Back" paint={paint} onPress={onBack} />
      </View>
      <Text
        role="heading"
        aria-live="polite"
        aria-label={typed ? `Number ${typed}` : "Type a number"}
        maxFontSizeMultiplier={1}
        style={[styles.typed, { fontSize: big, lineHeight: big * 1.08, color: paint.ink }]}
      >
        {typed.padEnd(2, "–")}
      </Text>

      <View style={styles.now}>
        {painting ? (
          <>
            <View style={styles.row}>
              <Pressable
                role="button"
                aria-label={`Look at ${painting.title}`}
                onPress={() => onPicture(painting.number)}
                style={({ pressed }) => [styles.open, pressed && { opacity: 0.7 }]}
              >
                <Image source={painting.picture} alt="" contentFit="cover" style={styles.image} />
                <View style={styles.fill}>
                  <Text maxFontSizeMultiplier={1.3} style={[styles.title, { color: paint.ink }]}>
                    {painting.title}
                  </Text>
                  <Text style={[styles.time, { color: paint.quiet }]}>
                    {clock(painting.seconds - at)} left
                  </Text>
                </View>
              </Pressable>
              <Pressable
                role="button"
                aria-label={playing ? "Pause" : "Play"}
                onPress={onPlay}
                style={({ pressed }) => [
                  styles.play,
                  { backgroundColor: paint.ink },
                  pressed && { opacity: 0.8 },
                ]}
              >
                {playing ? (
                  <Pause size={26} strokeWidth={1.5} color={paint.wall} fill={paint.wall} />
                ) : (
                  <Play size={26} strokeWidth={1.5} color={paint.wall} fill={paint.wall} />
                )}
              </Pressable>
            </View>
            <View
              role="progressbar"
              aria-label="Heard so far"
              aria-valuemin={0}
              aria-valuemax={painting.seconds}
              aria-valuenow={at}
              style={[styles.track, { backgroundColor: paint.tint }]}
            >
              <View
                style={{
                  width: `${(at / painting.seconds) * 100}%`,
                  height: "100%",
                  backgroundColor: paint.ink,
                }}
              />
            </View>
            {height > 640 && (
              <Text style={[styles.spoken, { color: paint.ink }]}>{painting.spoken}</Text>
            )}
          </>
        ) : (
          <Text aria-live="polite" style={[styles.spoken, { color: paint.ink }]}>
            {hint}
          </Text>
        )}
      </View>

      <View style={styles.pad}>
        {KEYS.map((digit) => (
          <Key key={digit} name={digit} height={key} paint={paint} onPress={() => press(digit)} />
        ))}
        <View style={styles.key} />
        <Key name="0" height={key} paint={paint} onPress={() => press("0")} />
        <Key name="" height={key} paint={paint} onPress={() => onType(typed.slice(0, -1))} />
      </View>
    </ScrollView>
  );
}

type KeyProps = { name: string; height: number; paint: Paint; onPress: () => void };

/** A digit, or without a name the key that takes one back. */
function Key({ name, height, paint, onPress }: KeyProps) {
  return (
    <Pressable
      role="button"
      aria-label={name || "Delete"}
      onPress={onPress}
      style={({ pressed }) => [
        styles.key,
        { height, backgroundColor: pressed ? paint.ink : paint.tint },
      ]}
    >
      {({ pressed }) =>
        name ? (
          <Text
            maxFontSizeMultiplier={1.1}
            style={[styles.digit, { color: pressed ? paint.wall : paint.ink }]}
          >
            {name}
          </Text>
        ) : (
          <Delete size={28} strokeWidth={1.6} color={pressed ? paint.wall : paint.ink} />
        )
      }
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: 20 },
  bar: { marginLeft: -14 },
  typed: { ...tight, fontFamily: fonts.light, fontVariant: ["tabular-nums"], letterSpacing: 4 },
  now: { flexGrow: 1, minHeight: 96, paddingTop: 10, paddingBottom: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 14 },
  open: { flex: 1, flexDirection: "row", alignItems: "center", gap: 14 },
  image: { width: 56, height: 72 },
  fill: { flex: 1 },
  title: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 22 },
  time: {
    ...tight,
    marginTop: 3,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    fontVariant: ["tabular-nums"],
  },
  play: { width: 60, height: 60, alignItems: "center", justifyContent: "center" },
  track: { height: 3, marginTop: 12 },
  spoken: { ...tight, marginTop: 14, fontFamily: fonts.body, fontSize: 19, lineHeight: 27 },
  pad: { flexDirection: "row", flexWrap: "wrap", gap: 3 },
  key: { flexGrow: 1, flexBasis: "32%", alignItems: "center", justifyContent: "center" },
  digit: { ...tight, fontFamily: fonts.light, fontSize: 32, lineHeight: 40 },
});
