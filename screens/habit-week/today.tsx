import { Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAY_NAMES, type Habit, isDone, isPlanned, TODAY } from "./data";
import { RoundButton } from "./parts";
import { HabitRow } from "./row";
import { colors, fonts, tight } from "./theme";

type Props = {
  habits: Habit[];
  /** The name of a habit that was just deleted and can still come back. */
  deleted?: string;
  onUndo: () => void;
  onTick: (id: string) => void;
  onOpen: (id: string) => void;
  onNew: () => void;
};

export function Today({ habits, deleted, onUndo, onTick, onOpen, onNew }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const planned = habits.filter(isPlanned);
  const left = planned.filter((habit) => !isDone(habit)).length;
  const size = Math.min(width * 0.135, height * 0.075, 58);
  const line =
    planned.length === 0
      ? "Nothing planned today"
      : left === 0
        ? "All done for today"
        : `${planned.length - left} done, ${left} to go`;

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 14, paddingBottom: Math.max(insets.bottom, 12) },
        ]}
      >
        <View style={styles.head}>
          <View style={styles.titles}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.1}
              style={[styles.title, { fontSize: size, lineHeight: size * 1.15 }]}
            >
              {DAY_NAMES[TODAY]}
            </Text>
            <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.line}>
              {line}
            </Text>
          </View>
          <RoundButton icon={Plus} label="New habit" ground={colors.mint} onPress={onNew} />
        </View>
        {habits.map((habit) => (
          <HabitRow
            key={habit.id}
            habit={habit}
            width={width - 24}
            onOpen={() => onOpen(habit.id)}
            onTick={() => onTick(habit.id)}
          />
        ))}
      </ScrollView>
      {deleted && (
        <View style={[styles.undo, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.gone}>
            {deleted} is deleted
          </Text>
          <Pressable
            role="button"
            onPress={onUndo}
            style={({ pressed }) => [styles.bring, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.bringWord}>
              Undo
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.green },
  content: { flexGrow: 1, gap: 8, paddingHorizontal: 12 },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingLeft: 10,
    paddingRight: 4,
    paddingBottom: 18,
  },
  titles: { flex: 1 },
  title: { ...tight, fontFamily: fonts.heavy, letterSpacing: -2, color: colors.cream },
  line: {
    ...tight,
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 25,
    color: colors.onGreenMuted,
  },
  undo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingTop: 10,
    paddingLeft: 22,
    paddingRight: 12,
    backgroundColor: colors.greenLight,
  },
  gone: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 16, color: colors.cream },
  bring: { minHeight: 46, justifyContent: "center", paddingHorizontal: 14 },
  bringWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.butter },
});
