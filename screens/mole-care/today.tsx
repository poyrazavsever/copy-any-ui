import * as Haptics from "expo-haptics";
import { Check } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MOODS, PET, TASKS, type Task } from "./data";
import type { Page } from "./index";
import { Mole, TALL } from "./mole";
import { Tabs } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { done: string[]; onToggle: (id: string) => void; onOpen: (page: Page) => void };

export function Today({ done, onToggle, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const short = height < 640;
  const mole = Math.min(width * 0.42, (height * (short ? 0.29 : 0.32)) / TALL);
  const size = Math.min(width * 0.112, height * 0.058, 48);

  const toggle = (id: string) => {
    if (!done.includes(id)) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onToggle(id);
  };

  return (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + 8 }]}
    >
      <Tabs page="today" onOpen={onOpen} />
      {/* The mole stands on the edge of the list. */}
      <View style={[styles.top, { minHeight: mole * TALL + (short ? 8 : 34) }]}>
        <View style={styles.words} aria-live="polite">
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.mood, { fontSize: size, lineHeight: size * 1.08 }]}
          >
            {PET} is {MOODS[done.length]}
          </Text>
          <Text style={styles.count}>
            {done.length} of {TASKS.length} done
          </Text>
        </View>
        <Mole width={mole} cheers={done.length} />
      </View>

      <View
        style={[
          styles.list,
          { paddingTop: short ? 8 : 18, paddingBottom: Math.max(insets.bottom, 12) + 4 },
        ]}
      >
        {TASKS.map((task) => (
          <Row
            key={task.id}
            task={task}
            on={done.includes(task.id)}
            tall={short ? 62 : Math.min(84, height * 0.094)}
            onPress={() => toggle(task.id)}
          />
        ))}
      </View>
    </ScrollView>
  );
}

function Row({
  task,
  on,
  tall,
  onPress,
}: {
  task: Task;
  on: boolean;
  tall: number;
  onPress: () => void;
}) {
  const still = useReducedMotion();
  const full = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    const to = Number(on);
    full.set(still ? to : withSpring(to, { mass: 1, damping: 14, stiffness: 260 }));
  }, [on, still, full]);
  const fill = useAnimatedStyle(() => ({ transform: [{ scale: Math.max(0, full.get()) }] }));

  return (
    <Pressable
      role="checkbox"
      aria-label={`${task.name}. ${task.about}`}
      aria-checked={on}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { minHeight: tall }, pressed && { opacity: 0.6 }]}
    >
      <View style={styles.icon}>
        <task.Icon size={23} strokeWidth={2.1} color={colors.ink} />
      </View>
      <View style={styles.rowWords}>
        <Text style={styles.name}>{task.name}</Text>
        <Text style={styles.about}>{task.about}</Text>
      </View>
      <View style={styles.tick}>
        <Animated.View style={[styles.tickOn, fill]}>
          <Check size={21} strokeWidth={3.4} color={colors.white} />
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1 },
  top: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    paddingLeft: 24,
    paddingRight: 22,
  },
  words: { flex: 1, alignSelf: "center", gap: 10 },
  mood: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.2, color: colors.ink },
  count: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 25, color: colors.rustDeep },
  list: {
    marginTop: -5,
    zIndex: -1,
    paddingHorizontal: 20,
    backgroundColor: colors.white,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 6 },
  icon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.mist,
    borderRadius: 24,
  },
  rowWords: { flex: 1, gap: 1 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.ink },
  about: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  tick: {
    width: 36,
    height: 36,
    borderWidth: 2.5,
    borderColor: colors.lilacDeep,
    borderRadius: 18,
  },
  tickOn: {
    position: "absolute",
    top: -2.5,
    left: -2.5,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.rust,
    borderRadius: 18,
  },
});
