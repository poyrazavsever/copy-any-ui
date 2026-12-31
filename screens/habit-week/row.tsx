import { Check } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { type Habit, isDone, isPlanned, LETTERS, type Mark, TODAY, thisWeek } from "./data";
import { colors, fonts, tight } from "./theme";

const PAD = 18;

type Props = { habit: Habit; width: number; onOpen: () => void; onTick: () => void };

/** One habit and its week. The row opens it, the large mark is today. */
export function HabitRow({ habit, width, onOpen, onTick }: Props) {
  const big = width > 340 ? 54 : 46;
  const cell = (width - PAD * 2 - big) / 6;
  const done = isDone(habit);
  return (
    <View style={[styles.row, { backgroundColor: habit.color }]}>
      <Pressable
        role="button"
        aria-label={`${habit.name}, ${habit.when}. See twelve weeks`}
        onPress={onOpen}
        style={({ pressed }) => [styles.words, pressed && { opacity: 0.6 }]}
      >
        <Text maxFontSizeMultiplier={1.3} style={styles.name}>
          {habit.name}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.when}>
          {habit.when}
        </Text>
      </Pressable>
      <View style={[styles.week, { height: big }]}>
        {thisWeek(habit).map((mark, day) =>
          day === TODAY && isPlanned(habit) ? (
            <Pressable
              key={LETTERS[day] + String(day)}
              role="checkbox"
              aria-checked={done}
              aria-label={`${habit.name}, done today`}
              onPress={onTick}
              style={[styles.today, { width: big, height: big, borderRadius: big / 2 }]}
            >
              <Text aria-hidden allowFontScaling={false} style={styles.letter}>
                {LETTERS[day]}
              </Text>
              <Disc on={done} size={big} way={cell * (6 - TODAY) + PAD + big + 12} />
            </Pressable>
          ) : (
            <Dot key={LETTERS[day] + String(day)} mark={mark} day={day} cell={cell} />
          ),
        )}
      </View>
    </View>
  );
}

function Dot({ mark, day, cell }: { mark: Mark; day: number; cell: number }) {
  const size = Math.min(cell - 6, 36);
  const round = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View aria-hidden style={[styles.cell, { width: cell }]}>
      <View style={[styles.dot, round, mark === "x" && styles.full, mark === "o" && styles.ring]}>
        {mark !== "x" && (
          <Text allowFontScaling={false} style={styles.letter}>
            {LETTERS[day]}
          </Text>
        )}
      </View>
    </View>
  );
}

/** Rolls in from the edge of the row and comes to rest with its tick upright. */
function Disc({ on, size, way }: { on: boolean; size: number; way: number }) {
  const still = useReducedMotion();
  const at = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    const to = on ? 1 : 0;
    const easing = on ? Easing.out(Easing.back(1.1)) : Easing.in(Easing.quad);
    at.set(still ? to : withTiming(to, { duration: on ? 680 : 300, easing }));
  }, [on, still, at]);
  const roll = useAnimatedStyle(() => {
    const left = (1 - at.get()) * way;
    // A wheel turns by the way it travels divided by its radius.
    return { transform: [{ translateX: left }, { rotate: `${left / (size / 2)}rad` }] };
  });
  return (
    <Animated.View
      aria-hidden
      pointerEvents="none"
      style={[styles.disc, { width: size, height: size, borderRadius: size / 2 }, roll]}
    >
      <Check size={size * 0.5} strokeWidth={3.6} color={colors.cream} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexGrow: 1,
    justifyContent: "space-between",
    overflow: "hidden",
    paddingHorizontal: PAD,
    paddingTop: 8,
    paddingBottom: 16,
    borderRadius: 32,
  },
  words: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 4,
  },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  when: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.ink },
  week: { flexDirection: "row", alignItems: "center" },
  cell: { alignItems: "center" },
  dot: { alignItems: "center", justifyContent: "center" },
  full: { backgroundColor: colors.ink },
  ring: { borderWidth: 2.5, borderColor: colors.ink },
  letter: { ...tight, fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  today: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.55)",
  },
  disc: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
});
