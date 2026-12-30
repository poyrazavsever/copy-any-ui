import { CalendarDays, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Block } from "./block";
import { MONTH, type Task, weekday } from "./data";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  day: number;
  tasks: Task[];
  /** The next day that still has something to do. */
  next?: number;
  onDay: (day: number) => void;
  onTick: (id: string) => void;
  onUndo?: () => void;
  onOpen: (id: string) => void;
  onAdd: () => void;
  onMonth: () => void;
};

export function Tasks(props: Props) {
  const { day, tasks, next, onDay, onTick, onUndo, onOpen, onAdd, onMonth } = props;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const head = insets.top + (height < 640 ? 100 : 124);
  const [room, setRoom] = useState(height - head);
  const left = tasks.filter((task) => !task.done);
  const done = tasks.length - left.length;
  // Two or three blocks share the whole height; one alone would be a wall.
  const tall = Math.min(Math.max(104, room / Math.max(1, left.length)), height * 0.34);
  const last = left[left.length - 1]?.id;

  return (
    <View style={styles.page}>
      <View style={[styles.head, { minHeight: head, paddingTop: insets.top + 6 }]}>
        <View style={styles.row}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            numberOfLines={1}
            style={[styles.title, { fontSize: Math.min(width * 0.115, 50) }]}
          >
            {weekday(day)}
          </Text>
          <IconButton icon={CalendarDays} label="Month" color={colors.onBlack} onPress={onMonth} />
          <IconButton icon={Plus} label="New task" color={colors.onBlack} onPress={onAdd} />
        </View>
        <View style={[styles.row, styles.under]}>
          <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.count}>
            {day} {MONTH.name}, {left.length} left{done ? `, ${done} done` : ""}
          </Text>
          {onUndo && (
            <Pressable
              role="button"
              onPress={onUndo}
              style={({ pressed }) => [styles.undo, pressed && { opacity: 0.5 }]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.undoWord}>
                Undo
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.content}
        onLayout={(event) => setRoom(event.nativeEvent.layout.height)}
      >
        {tasks.map((task) => (
          <Block
            key={task.id}
            task={task}
            tall={tall}
            foot={task.id === last && tall * left.length > room - 20 ? insets.bottom * 0.6 : 0}
            onTick={() => onTick(task.id)}
            onOpen={() => onOpen(task.id)}
          />
        ))}
        {left.length === 0 && (
          <View style={[styles.empty, { paddingBottom: Math.max(insets.bottom, 20) }]}>
            <Text maxFontSizeMultiplier={1.15} style={styles.emptyWord}>
              {done ? "That was all of it." : "Nothing here yet."}
            </Text>
            <Pressable
              role="button"
              onPress={() => (next ? onDay(next) : onAdd())}
              style={({ pressed }) => [styles.next, pressed && { opacity: 0.8 }]}
            >
              <Text maxFontSizeMultiplier={1.3} style={styles.nextWord}>
                {next ? `Look at ${weekday(next)} ${next}` : "Add a task"}
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.black },
  head: { paddingLeft: 20, paddingRight: 8 },
  row: { flexDirection: "row", alignItems: "center" },
  /** As tall as the undo button, so nothing jumps when it comes. */
  under: { minHeight: 44, marginTop: -6 },
  title: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    letterSpacing: -1.8,
    color: colors.onBlack,
  },
  count: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 22,
    color: colors.onBlackMuted,
  },
  undo: { minHeight: 44, justifyContent: "center", paddingHorizontal: 12 },
  undoWord: { ...tight, fontFamily: fonts.medium, fontSize: 17, color: colors.coral },
  list: { flex: 1 },
  content: { flexGrow: 1 },
  empty: { flex: 1, justifyContent: "space-between", gap: 24, paddingHorizontal: 20 },
  emptyWord: {
    ...tight,
    paddingTop: 20,
    fontFamily: fonts.bold,
    fontSize: 60,
    lineHeight: 62,
    letterSpacing: -2.4,
    color: colors.sky,
  },
  next: {
    minHeight: 64,
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.coral,
  },
  nextWord: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: colors.ink },
});
