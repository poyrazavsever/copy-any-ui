import { Check, Play } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAY, MOVES, minutes, TOO_MUCH, word } from "./data";
import { Feel } from "./feel";
import { Leg } from "./leg";
import { Pill, Round } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  done: string[];
  feel: number;
  bend: number;
  onFeel: (feel: number) => void;
  onOpen: (id: string) => void;
  onWeeks: () => void;
};

/** The next move is the big picture, the rest of the day is a short list. */
export function Today({ done, feel, bend, onFeel, onOpen, onWeeks }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const left = MOVES.filter((move) => !done.includes(move.id));
  const next = left[0];
  const rest = feel >= TOO_MUCH;
  const shown = next ?? MOVES[MOVES.length - 1];

  return (
    <ScrollView
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingBottom: Math.max(insets.bottom, 16) + 12,
      }}
    >
      <View style={styles.head}>
        <Text maxFontSizeMultiplier={1.2} style={styles.day}>
          Day {DAY} with the new knee
        </Text>
        <Pill label={`Bend ${bend} degrees, see your weeks`} text={`${bend}°`} onPress={onWeeks} />
      </View>
      <Text
        role="heading"
        maxFontSizeMultiplier={1.1}
        style={[styles.title, { fontSize: Math.min(width * 0.092, 38) }]}
      >
        {rest
          ? "Rest the knee today"
          : next
            ? `${word(left.length)} ${left.length === 1 ? "move" : "moves"} left,\n${minutes(left)} minutes`
            : "All done for today"}
      </Text>

      {shown && (
        <View style={styles.hero}>
          <Leg
            key={shown.id}
            move={shown}
            wide={Math.min(width, height * 0.44)}
            room={width}
            still={0.8}
          />
          {next && (
            <View style={styles.start}>
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                  {next.name}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.small}>
                  {next.times} times, hold {next.stay} seconds
                </Text>
              </View>
              <Round
                icon={Play}
                size={76}
                look="coral"
                off={rest}
                label={`Start ${next.name.toLowerCase()}`}
                onPress={() => onOpen(next.id)}
              />
            </View>
          )}
        </View>
      )}

      <View style={styles.side}>
        {MOVES.filter((move) => move !== next).map((move) => {
          const ready = done.includes(move.id);
          return (
            <Pressable
              key={move.id}
              role="button"
              aria-label={`${move.name}, ${move.times} times${ready ? ", done" : ""}`}
              aria-disabled={rest}
              disabled={rest}
              onPress={() => onOpen(move.id)}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.65 }]}
            >
              <View style={[styles.mark, ready && { backgroundColor: colors.blue }]}>
                {ready && <Check size={20} strokeWidth={3} color={colors.white} />}
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.rowName}>
                {move.name}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.small}>
                {ready ? "Done" : `${move.times} times`}
              </Text>
            </Pressable>
          );
        })}
        <View style={styles.feel}>
          <Feel value={feel} onChange={onFeel} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  side: { paddingHorizontal: 20 },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 20,
  },
  day: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 18, color: colors.blue },
  title: {
    ...tight,
    marginTop: 10,
    paddingHorizontal: 20,
    fontFamily: fonts.big,
    lineHeight: 42,
    color: colors.blue,
  },
  hero: { marginTop: 14, marginBottom: 6 },
  start: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginTop: 16,
    paddingHorizontal: 20,
  },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.big, fontSize: 25, lineHeight: 32, color: colors.blue },
  small: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  row: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 14 },
  mark: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  rowName: { ...tight, flex: 1, fontFamily: fonts.strong, fontSize: 19, color: colors.blue },
  feel: { marginTop: 24 },
});
