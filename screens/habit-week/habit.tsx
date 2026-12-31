import { ArrowLeft, Trash2 } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  type Habit,
  isDone,
  isPlanned,
  kindLine,
  LETTERS,
  type Mark,
  MONTHS,
  marksOf,
  NOW,
  runs,
  WEEKS,
} from "./data";
import { BigButton, RoundButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { habit: Habit; onTick: () => void; onDelete: () => void; onBack: () => void };

/** Twelve weeks in the colour of the habit. Every full dot is a day it was done. */
export function HabitPage({ habit, onTick, onDelete, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { best, now } = runs(habit);
  const marks = marksOf(habit);
  const size = Math.min(width * 0.105, 44);
  const step = Math.max(27, Math.min(height * 0.037, 36));
  const done = isDone(habit);

  return (
    <View style={[styles.page, { backgroundColor: habit.color }]}>
      <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
        <RoundButton icon={ArrowLeft} label="Back to today" onPress={onBack} />
        <RoundButton icon={Trash2} label={`Delete ${habit.name}`} onPress={onDelete} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.08 }]}
        >
          {habit.name}
        </Text>
        <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.line}>
          {kindLine(habit)}
        </Text>

        <View
          role="img"
          aria-label={`Twelve weeks, ${marks.filter((mark) => mark === "x").length} days done`}
          style={styles.grid}
        >
          <View aria-hidden style={styles.week}>
            <View style={styles.month} />
            {LETTERS.map((letter, day) => (
              <Text
                key={letter + String(day)}
                allowFontScaling={false}
                style={[styles.small, styles.letter]}
              >
                {letter}
              </Text>
            ))}
          </View>
          {WEEKS.map((week) => (
            <View
              key={week}
              aria-hidden
              style={[styles.week, { height: step }, !!MONTHS[week] && week > 0 && styles.apart]}
            >
              <Text allowFontScaling={false} style={[styles.small, styles.month]}>
                {MONTHS[week] ?? ""}
              </Text>
              {marks.slice(week * 7, week * 7 + 7).map((mark, day) => (
                <View key={LETTERS[day] + String(day)} style={styles.cell}>
                  <Dot mark={mark} size={step - 7} today={week * 7 + day === NOW} />
                </View>
              ))}
            </View>
          ))}
        </View>

        <View style={styles.runs}>
          <Run word="Best run" days={best} />
          <Run word="This run" days={now} />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <BigButton
          word={
            !isPlanned(habit) ? "Not planned today" : done ? "Not done after all" : "Done today"
          }
          off={!isPlanned(habit)}
          quiet={done}
          onPress={onTick}
        />
      </View>
    </View>
  );
}

function Dot({ mark, size, today }: { mark: Mark; size: number; today: boolean }) {
  const small = mark === "-" || mark === ".";
  const across = small ? 5 : size;
  return (
    <View
      style={[
        { width: across, height: across, borderRadius: across / 2 },
        mark === "o" ? styles.ring : styles.full,
        small && { opacity: 0.35 },
        today && mark === "o" && styles.open,
      ]}
    />
  );
}

function Run({ word, days }: { word: string; days: number }) {
  return (
    <View style={styles.run}>
      <Text maxFontSizeMultiplier={1.3} style={styles.runWord}>
        {word}
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={styles.days}>
        {days === 1 ? "1 day" : `${days} days`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bar: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 16 },
  content: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 16,
  },
  title: { ...tight, fontFamily: fonts.heavy, letterSpacing: -1.4, color: colors.ink },
  line: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
  },
  grid: { marginVertical: 18 },
  week: { flexDirection: "row", alignItems: "center" },
  apart: { marginTop: 8 },
  month: { width: 40 },
  small: { ...tight, fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  letter: { flex: 1, paddingBottom: 6, textAlign: "center" },
  cell: { flex: 1, alignItems: "center" },
  full: { backgroundColor: colors.ink },
  ring: { borderWidth: 2, borderColor: colors.ink },
  // Today is not missed yet, it is waiting.
  open: { borderWidth: 0, backgroundColor: "rgba(255, 255, 255, 0.75)" },
  runs: { flexDirection: "row" },
  run: { flex: 1 },
  runWord: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.ink },
  days: {
    ...tight,
    marginTop: 2,
    fontFamily: fonts.bold,
    fontSize: 27,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  foot: { paddingTop: 6, paddingHorizontal: 16 },
});
