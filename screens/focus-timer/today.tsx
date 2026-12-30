import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, length, type Task, TODAY } from "./data";
import { MiniDisc, WideButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import type { Timer } from "./use-timer";

const COUNT = ["Nothing", "One thing", "Two things", "Three things", "Four things", "Five things"];

type Props = {
  tasks: Task[];
  picked: string;
  focused: number;
  timer: Timer;
  onPick: (id: string) => void;
  onFocus: () => void;
};

export function Today({ tasks, picked, focused, timer, onPick, onFocus }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const left = tasks.filter((task) => !task.done).length;
  const busy = timer.phase !== "ready";
  const size = Math.min(width * 0.112, 48);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + (height < 640 ? 14 : 30) },
        ]}
      >
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.14 }]}
        >
          {COUNT[left] ?? `${left} things`} {left ? "left today" : "left. Go outside."}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.under}>
          {TODAY}, {length(focused)} of focus so far
        </Text>

        <View role="radiogroup" aria-label="What to work on" style={styles.list}>
          {tasks.map((task) => {
            if (task.done) {
              return (
                <View key={task.id} style={styles.row}>
                  <View style={styles.check}>
                    <Check aria-hidden size={22} strokeWidth={3} color={colors.eggshell} />
                  </View>
                  <Text style={[styles.name, styles.struck]}>{task.name}</Text>
                  <Text style={styles.minutes}>Done</Text>
                </View>
              );
            }
            const on = task.id === picked;
            return (
              <Pressable
                key={task.id}
                role="radio"
                aria-checked={on}
                // While the disc runs, it runs for the task it was started with.
                disabled={busy}
                aria-disabled={busy}
                onPress={() => onPick(task.id)}
                style={[styles.row, on && styles.on]}
              >
                <MiniDisc
                  minutes={task.minutes}
                  size={44}
                  ground={on ? colors.eggshell : colors.shell}
                />
                <Text style={[styles.name, on && { color: colors.onBlue }]}>{task.name}</Text>
                <Text style={[styles.minutes, on && { color: colors.onBlueMuted }]}>
                  {task.minutes} min
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      {left > 0 && (
        <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <WideButton
            label={
              busy
                ? `Back to the timer, ${clock(timer.left)}`
                : `Focus for ${timer.length / 60} minutes`
            }
            look="poppy"
            onPress={onFocus}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.eggshell },
  content: { flexGrow: 1, paddingHorizontal: 12, paddingBottom: 12 },
  title: {
    ...tight,
    maxWidth: 340,
    paddingHorizontal: 12,
    fontFamily: fonts.bold,
    letterSpacing: -2,
    color: colors.blue,
  },
  under: {
    ...tight,
    marginTop: 12,
    paddingHorizontal: 12,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
  },
  list: { marginTop: 26, gap: 4 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 80,
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 26,
  },
  on: { minHeight: 92, paddingHorizontal: 20, backgroundColor: colors.blue },
  check: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.blue,
    borderRadius: 22,
  },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 23,
    color: colors.blue,
  },
  struck: { textDecorationLine: "line-through", color: colors.muted },
  minutes: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  foot: { flexDirection: "row", paddingHorizontal: 16, paddingTop: 10 },
});
