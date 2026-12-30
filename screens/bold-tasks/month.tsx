import { ArrowLeft, ArrowRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MONTH, type Task, TODAY, weekday } from "./data";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

const LETTERS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const DAYS = Array.from({ length: MONTH.days }, (_, i) => i + 1);
const GAPS = LETTERS.slice(0, MONTH.starts);

type Props = {
  day: number;
  tasks: Task[];
  onDay: (day: number) => void;
  onBack: () => void;
};

/** Two names, and how many more there are. */
function some(names: string[]) {
  if (names.length === 0) return "Nothing planned";
  if (names.length < 3) return names.join(", ");
  return `${names.slice(0, 2).join(", ")} and ${names.length - 2} more`;
}

/** Every task is one bar of its colour in its day. */
export function Month({ day, tasks, onDay, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const rows = Math.ceil((MONTH.starts + MONTH.days) / 7);
  const cell = Math.max(52, Math.min(108, (height * 0.56) / rows));
  const chosen = tasks.filter((task) => task.day === day);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 6 }]}>
        <View style={styles.head}>
          <IconButton icon={ArrowLeft} label="Back" color={colors.ink} onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
            {MONTH.name}
          </Text>
        </View>
        <View aria-hidden style={styles.grid}>
          {LETTERS.map((letter) => (
            <Text key={letter} maxFontSizeMultiplier={1.2} style={[styles.cell, styles.letter]}>
              {letter}
            </Text>
          ))}
        </View>
        <View style={styles.grid}>
          {GAPS.map((letter) => (
            <View key={letter} style={[styles.cell, styles.box, { height: cell }]} />
          ))}
          {DAYS.map((date) => {
            const own = tasks.filter((task) => task.day === date);
            const on = date === day;
            return (
              <Pressable
                key={date}
                role="button"
                aria-pressed={on}
                aria-label={`${weekday(date)} ${date} ${MONTH.name}, ${own.length} tasks`}
                onPress={() => onDay(date)}
                style={[styles.cell, styles.box, { height: cell }, on && styles.on]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[
                    styles.date,
                    own.length === 0 && { color: colors.muted },
                    date === TODAY && styles.today,
                    on && { color: colors.onBlack },
                  ]}
                >
                  {date}
                </Text>
                <View style={styles.bars}>
                  {own.slice(0, 5).map((task) => (
                    <View
                      key={task.id}
                      style={{
                        height: cell < 66 ? 3 : 6,
                        backgroundColor:
                          on || task.color !== "cream" ? colors[task.color] : colors.sand,
                      }}
                    />
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <Pressable
        role="button"
        aria-label={`Open ${weekday(day)} ${day}`}
        onPress={onBack}
        style={({ pressed }) => [
          styles.foot,
          { paddingBottom: Math.max(insets.bottom, 18) },
          pressed && { opacity: 0.85 },
        ]}
      >
        <View style={styles.footWords}>
          <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.footTitle}>
            {weekday(day)} {day}
          </Text>
          <Text numberOfLines={2} maxFontSizeMultiplier={1.2} style={styles.names}>
            {some(chosen.map((task) => task.name))}
          </Text>
        </View>
        <ArrowRight size={30} strokeWidth={2.2} color={colors.onBlack} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  content: { flexGrow: 1, paddingBottom: 16 },
  head: { flexDirection: "row", alignItems: "center", paddingLeft: 6, paddingBottom: 14 },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 42,
    lineHeight: 50,
    letterSpacing: -1.6,
    color: colors.ink,
  },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: `${100 / 7}%` },
  letter: {
    ...tight,
    paddingLeft: 8,
    paddingBottom: 6,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.muted,
  },
  box: { padding: 7, borderTopWidth: 1.5, borderTopColor: colors.line },
  on: { backgroundColor: colors.black, borderTopColor: colors.black },
  date: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 22, color: colors.ink },
  today: { textDecorationLine: "underline" },
  bars: { flex: 1, justifyContent: "flex-end", gap: 2 },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 20,
    paddingTop: 18,
    backgroundColor: colors.black,
  },
  footWords: { flex: 1, minHeight: 78, gap: 4 },
  footTitle: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 33,
    letterSpacing: -0.8,
    color: colors.onBlack,
  },
  names: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 21,
    color: colors.onBlackMuted,
  },
});
