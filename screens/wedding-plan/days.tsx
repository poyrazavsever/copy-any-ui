import { Image } from "expo-image";
import { ArrowRight, Check } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, TASKS, type Task, WEDDING } from "./data";
import { Money } from "./money";
import { colors, fonts, tight } from "./theme";

type Props = {
  done: string[];
  waiting: string[];
  onTick: (id: string) => void;
  onUndo: () => void;
  onTables: () => void;
};

/** How long is left, the next three things, and the money. */
export function Days({ done, waiting, onTick, onUndo, onTables }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const scroll = useRef<ScrollViewInstance>(null);
  const grown = useRef(false);
  // A ticked thing stays a moment, so you see the tick before the next one moves up.
  const [leaving, setLeaving] = useState<string[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const tick = (id: string) => {
    if (done.includes(id)) return;
    onTick(id);
    setLeaving((now) => [...now, id]);
    timers.current.push(
      setTimeout(() => setLeaving((now) => now.filter((other) => other !== id)), 650),
    );
  };
  const open = (task: Task) =>
    task.chairs ? waiting.length > 0 : !done.includes(task.id) || leaving.includes(task.id);
  const next = TASKS.filter(open).slice(0, 3);
  const spent = TASKS.filter((task) => done.includes(task.id) && task.costs);

  const digits = Math.min(width * 0.52, height * 0.235);
  const words = Math.min(width * 0.068, 29);
  const top = insets.top + height * (height < 620 ? 0.145 : 0.115);
  // The flower ends where the words begin, so it only ever touches the number.
  const flower = Math.min(width * 0.94, top + digits);

  return (
    <ScrollView
      ref={scroll}
      contentContainerStyle={{ flexGrow: 1 }}
      // The list of payments opens below the fold, so follow it down.
      onContentSizeChange={() => {
        if (grown.current) scroll.current?.scrollToEnd({ animated: true });
        grown.current = false;
      }}
    >
      <View style={{ paddingTop: top }}>
        <Image
          source={require("./pictures/poppy.webp")}
          alt=""
          contentFit="contain"
          style={{
            position: "absolute",
            top: -flower * 0.16,
            right: -flower * 0.34,
            width: flower,
            height: flower * 1.19,
            transform: [{ rotate: "24deg" }],
          }}
        />
        <View role="heading" aria-label={`${WEDDING.daysLeft} days until ${WEDDING.date}`}>
          <Text
            maxFontSizeMultiplier={1}
            style={[styles.digits, { fontSize: digits, lineHeight: digits }]}
          >
            {WEDDING.daysLeft}
          </Text>
          <Text
            maxFontSizeMultiplier={1.2}
            style={[styles.until, { fontSize: words, lineHeight: words * 1.15 }]}
          >
            days until {WEDDING.couple}
            {"\n"}say yes
          </Text>
        </View>
      </View>

      <View style={styles.list}>
        {next.length === 0 && <Text style={styles.free}>All done. Now just the day itself.</Text>}
        {next.map((task, index) => {
          const ticked = done.includes(task.id);
          const title = task.chairs
            ? `Find ${waiting.length === 1 ? waiting[0] : `${waiting.length} guests`} a chair`
            : task.title;
          const note = task.costs ? `${task.when}, ${euros(task.costs)}` : task.when;
          return (
            <Pressable
              key={task.id}
              role={task.chairs ? "button" : "checkbox"}
              aria-checked={task.chairs ? undefined : ticked}
              aria-label={`${title}, ${note}`}
              onPress={() => (task.chairs ? onTables() : tick(task.id))}
              style={({ pressed }) => [
                styles.task,
                index > 0 && styles.divided,
                pressed && { opacity: 0.6 },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, ticked && { color: colors.muted }]}>{title}</Text>
                <Text style={styles.note}>{note}</Text>
              </View>
              <View style={[styles.box, task.chairs && styles.arrow, ticked && styles.ticked]}>
                {ticked && <Check size={18} strokeWidth={3} color={colors.onPoppy} />}
                {task.chairs && <ArrowRight size={22} color={colors.poppy} />}
              </View>
            </Pressable>
          );
        })}
        {done.length > 0 && (
          <Pressable
            role="button"
            aria-label="Undo the last tick"
            onPress={onUndo}
            style={({ pressed }) => [styles.undo, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.undoWord}>Undo last tick</Text>
          </Pressable>
        )}
      </View>

      <Money
        more={spent}
        onToggle={(opened) => {
          grown.current = opened;
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  digits: {
    ...tight,
    paddingLeft: 20,
    fontFamily: fonts.serif,
    letterSpacing: -5,
    color: colors.ink,
  },
  until: {
    ...tight,
    paddingHorizontal: 24,
    fontFamily: fonts.serif,
    color: colors.ink,
  },
  list: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
  free: { ...tight, paddingVertical: 20, fontFamily: fonts.body, fontSize: 18, color: colors.ink },
  task: { flexDirection: "row", alignItems: "center", gap: 16, minHeight: 66, paddingVertical: 9 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  title: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  box: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.edge,
    borderRadius: 15,
  },
  arrow: { borderWidth: 0 },
  ticked: { borderColor: colors.poppy, backgroundColor: colors.poppy },
  undo: { alignSelf: "flex-start", minHeight: 44, justifyContent: "center" },
  undoWord: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.poppy },
});
