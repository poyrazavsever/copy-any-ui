import { Minus, Plus } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { DAYS } from "./data";
import { TrainDrawing } from "./parts";
import { colors, fonts, tight } from "./theme";

/** Five days to leave on. */
export function Days({ day, onChange }: { day: string; onChange: (id: string) => void }) {
  return (
    <View role="radiogroup" aria-label="Day in May" style={styles.days}>
      {DAYS.map((one) => {
        const on = one.id === day;
        const word = on && { color: colors.onCobalt };
        return (
          <Pressable
            key={one.id}
            role="radio"
            aria-label={one.long}
            aria-checked={on}
            onPress={() => onChange(one.id)}
            style={[styles.day, on && styles.dayOn]}
          >
            <Text maxFontSizeMultiplier={1.2} style={[styles.dayName, word]}>
              {one.short}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={[styles.dayNumber, word]}>
              {one.id}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** The train leaves, turns round out of sight and comes back the other way. */
export function Passing({ right, car, space }: { right: boolean; car: number; space: number }) {
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const turn = useSharedValue(right ? 0 : 1);

  useEffect(() => {
    const to = right ? 0 : 1;
    turn.set(still ? to : withTiming(to, { duration: 1100, easing: Easing.inOut(Easing.cubic) }));
  }, [right, still, turn]);

  const drive = useAnimatedStyle(() => {
    const away = 1 - Math.abs(turn.get() - 0.5) * 2;
    return {
      transform: [{ translateX: away * width * 1.05 }, { scaleX: turn.get() < 0.5 ? 1 : -1 }],
    };
  });

  return (
    <View style={[styles.passing, { paddingTop: space }]}>
      <Animated.View style={[styles.train, { paddingRight: width * 0.1 }, drive]}>
        <TrainDrawing cars={5} car={car} body={colors.red} glass={colors.cream} />
      </Animated.View>
    </View>
  );
}

export function Travellers({
  people,
  onChange,
}: {
  people: number;
  onChange: (n: number) => void;
}) {
  return (
    <View style={styles.people}>
      <Text aria-live="polite" style={styles.peopleWord}>
        {people === 1 ? "1 traveller" : `${people} travellers`}
      </Text>
      {([-1, 1] as const).map((step) => {
        const off = people + step < 1 || people + step > 4;
        const Icon = step < 0 ? Minus : Plus;
        return (
          <Pressable
            key={step}
            role="button"
            aria-label={step < 0 ? "One less" : "One more"}
            aria-disabled={off}
            disabled={off}
            onPress={() => onChange(people + step)}
            style={({ pressed }) => [styles.step, (off || pressed) && { opacity: 0.4 }]}
          >
            <Icon size={22} color={colors.cobalt} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  passing: { overflow: "hidden" },
  train: { width: "100%", alignItems: "flex-end" },
  days: { flexDirection: "row", marginHorizontal: -6 },
  day: {
    flex: 1,
    minHeight: 72,
    gap: 2,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
  },
  dayOn: { backgroundColor: colors.cobalt },
  dayName: { ...tight, fontFamily: fonts.medium, fontSize: 15, color: colors.muted },
  dayNumber: { ...tight, fontFamily: fonts.bold, fontSize: 24, color: colors.ink },
  people: { flexDirection: "row", alignItems: "center", gap: 10 },
  peopleWord: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 20, color: colors.ink },
  step: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.creamDeep,
    borderRadius: 6,
  },
});
