import { ArrowRight, Minus, Plus, RotateCcw } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MOVES } from "./data";
import { Numerals } from "./numerals";
import { IconButton } from "./parts";
import { clockText, LIMITS, lengthOf, type Plan, type Step } from "./plan";
import { colors, fonts, phases, tight } from "./theme";

type RoundsPageProps = {
  plan: Plan;
  steps: Step[];
  /** Seconds still to go when a workout is waiting, or null. */
  waiting: number | null;
  onPlan: (plan: Plan) => void;
  onStart: () => void;
  onGoOn: () => void;
  onWeek: () => void;
};

/** Four stripes to set, and what they add up to. */
export function RoundsPage(props: RoundsPageProps) {
  const { plan, steps, waiting, onPlan, onStart, onGoOn, onWeek } = props;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const total = clockText(lengthOf(steps));
  const last = MOVES[plan.rounds - 1].toLowerCase();
  const rows = [
    { id: "work", word: "Work", note: "seconds", ground: colors.coral, ink: colors.ink },
    { id: "rest", word: "Rest", note: "seconds", ground: colors.teal, ink: colors.white },
    {
      id: "rounds",
      word: "Rounds",
      note: plan.rounds > 1 ? `${MOVES[0]} to ${last}` : MOVES[0],
      ground: colors.white,
      ink: colors.ink,
    },
    {
      id: "sets",
      word: "Sets",
      note: "1 minute between",
      ground: colors.white,
      ink: colors.ink,
    },
  ] as const;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        <View style={{ paddingTop: insets.top + 4, paddingHorizontal: 20 }}>
          <View style={styles.head}>
            <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.title}>
              Full length
            </Text>
            <Pressable
              role="button"
              onPress={onWeek}
              style={({ pressed }) => [styles.link, pressed && { opacity: 0.5 }]}
            >
              <Text maxFontSizeMultiplier={1.3} style={styles.linkWord}>
                This week
              </Text>
            </Pressable>
          </View>
          <View role="img" aria-live="polite" aria-label={`${total} minutes`}>
            <Numerals
              text={total}
              width={width - 40}
              height={Math.min(height * 0.175, 160)}
              color={colors.ink}
            />
          </View>
        </View>
        {/* The workout from start to end, every stretch as long as it takes. */}
        <View aria-hidden style={[styles.strip, { height: height * 0.028 }]}>
          {steps.map((step) => (
            <View
              key={step.start}
              style={{ flex: step.length, backgroundColor: phases[step.kind].fill }}
            />
          ))}
        </View>
        {rows.map(({ id, word, note, ground, ink }) => {
          const { min, max, by } = LIMITS[id];
          const value = plan[id];
          const set = (to: number) => onPlan({ ...plan, [id]: Math.min(max, Math.max(min, to)) });
          const digits = String(value);
          return (
            <View
              key={id}
              style={[styles.row, { backgroundColor: ground }, id === "sets" && styles.divided]}
            >
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.3} style={[styles.word, { color: ink }]}>
                  {word}
                </Text>
                <Text maxFontSizeMultiplier={1.3} style={[styles.note, { color: ink }]}>
                  {note}
                </Text>
              </View>
              <IconButton
                Icon={Minus}
                label={`Less: ${word.toLowerCase()}`}
                color={ink}
                disabled={value === min}
                onPress={() => set(value - by)}
              />
              <View
                role="img"
                aria-live="polite"
                aria-label={`${word} ${digits}`}
                style={styles.value}
              >
                <Numerals text={digits} width={digits.length * 29 - 3} height={46} color={ink} />
              </View>
              <IconButton
                Icon={Plus}
                label={`More: ${word.toLowerCase()}`}
                color={ink}
                disabled={value === max}
                onPress={() => set(value + by)}
              />
            </View>
          );
        })}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: insets.bottom }]}>
        <Pressable
          role="button"
          onPress={waiting === null ? onStart : onGoOn}
          style={({ pressed }) => [styles.start, pressed && { opacity: 0.7 }]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.startWord}>
            {waiting === null ? "Start" : `Go on, ${clockText(waiting)} left`}
          </Text>
          {waiting === null && <ArrowRight size={30} strokeWidth={2.5} color={colors.white} />}
        </Pressable>
        {waiting !== null && (
          <IconButton Icon={RotateCcw} label="Start over" color={colors.white} onPress={onStart} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { ...tight, fontFamily: fonts.bold, fontSize: 24, lineHeight: 30, color: colors.ink },
  link: { minHeight: 48, justifyContent: "center", paddingLeft: 16 },
  linkWord: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.teal,
    textDecorationLine: "underline",
  },
  strip: { flexDirection: "row", marginHorizontal: 20, marginTop: 14, marginBottom: 18 },
  row: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 68,
    paddingVertical: 6,
    paddingLeft: 20,
    paddingRight: 8,
  },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  words: { flex: 1 },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 26, lineHeight: 30, letterSpacing: -0.5 },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20 },
  value: { width: 62, alignItems: "center" },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 12,
    backgroundColor: colors.ink,
  },
  start: {
    flex: 1,
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 20,
    paddingRight: 10,
  },
  startWord: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 26,
    lineHeight: 32,
    color: colors.white,
  },
});
