import { Minus, Plus } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { byStart, hour, type Ring } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  rings: Ring[];
  dinner: number;
  onDinner: (minutes: number) => void;
  onStart: () => void;
  onTimes: () => void;
};

/** Everything ends at the same moment, so the page only says when each thing begins. */
export function Meal({ rings, dinner, onDinner, onStart, onTimes }: Props) {
  const insets = useSafeAreaInsets();
  const size = Math.min(72, useWindowDimensions().width * 0.172);
  const list = byStart(rings);
  const first = list[0];

  return (
    <View style={[styles.page, { paddingTop: insets.top + 12 }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
          Eat at
        </Text>
        <View style={styles.dinner}>
          <Text
            aria-live="polite"
            allowFontScaling={false}
            style={[styles.hour, { fontSize: size }]}
          >
            {hour(dinner)}
          </Text>
          <Step label="Five minutes earlier" onPress={() => onDinner(dinner - 5)} />
          <Step more label="Five minutes later" onPress={() => onDinner(dinner + 5)} />
        </View>
        <View style={styles.list}>
          {list.length === 0 && (
            <Text maxFontSizeMultiplier={1.3} style={styles.none}>
              Nothing is on the hob yet. Pick a food and its time first.
            </Text>
          )}
          {list.map((ring) => (
            <View
              key={ring.id}
              accessible
              aria-label={`${ring.food} on at ${hour(dinner - ring.minutes)}, for ${ring.minutes} minutes`}
              style={styles.row}
            >
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.1} style={styles.start}>
                  {hour(dinner - ring.minutes)}
                </Text>
                <Text maxFontSizeMultiplier={1.1} style={styles.food}>
                  {ring.food}
                </Text>
              </View>
              <View style={styles.lane}>
                <Bar share={ring.minutes / (first?.minutes ?? 1)} />
              </View>
              <Text maxFontSizeMultiplier={1.1} style={styles.minutes}>
                {ring.minutes} min
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <Pressable
        role="button"
        onPress={first ? onStart : onTimes}
        style={({ pressed }) => [styles.go, pressed && { opacity: 0.85 }]}
      >
        <Text maxFontSizeMultiplier={1.2} style={styles.goWord}>
          {first ? `${first.food} on now` : "See usual times"}
        </Text>
      </Pressable>
    </View>
  );
}

/** As long as it cooks, grown back from the moment of eating. */
function Bar({ share }: { share: number }) {
  const still = useReducedMotion();
  const long = useSharedValue(still ? share : 0);
  useEffect(() => {
    long.set(
      still ? share : withTiming(share, { duration: 520, easing: Easing.out(Easing.cubic) }),
    );
  }, [share, still, long]);
  const grow = useAnimatedStyle(() => ({ width: `${long.get() * 100}%` }));
  return <Animated.View style={[styles.bar, grow]} />;
}

function Step({ more, label, onPress }: { more?: boolean; label: string; onPress: () => void }) {
  const Icon = more ? Plus : Minus;
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.step, pressed && { opacity: 0.6 }]}
    >
      <Icon size={24} strokeWidth={2.6} color={colors.white} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 12 },
  title: {
    ...tight,
    letterSpacing: -1,
    fontFamily: fonts.body,
    fontSize: 36,
    lineHeight: 42,
    color: colors.onNight,
  },
  dinner: { flexDirection: "row", alignItems: "center", gap: 8 },
  hour: {
    ...tight,
    flex: 1,
    letterSpacing: -3,
    fontFamily: fonts.big,

    lineHeight: 78,
    fontVariant: ["tabular-nums"],
    color: colors.white,
  },
  step: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: colors.ring,
  },
  list: { flexGrow: 1, justifyContent: "space-evenly", paddingTop: 16 },
  none: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 28, color: colors.onNight },
  row: { minHeight: 72, justifyContent: "center" },
  words: { flexDirection: "row", alignItems: "baseline", gap: 12 },
  start: {
    ...tight,
    fontFamily: fonts.big,
    fontSize: 24,
    lineHeight: 32,
    fontVariant: ["tabular-nums"],
    color: colors.white,
  },
  food: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.white,
  },
  minutes: {
    ...tight,
    position: "absolute",
    top: 12,
    right: 0,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 26,
    color: colors.onNight,
  },
  lane: { height: 16, marginTop: 6, alignItems: "flex-end" },
  bar: {
    height: 16,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    backgroundColor: colors.hot,
  },
  go: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 20,
    marginBottom: 10,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: colors.white,
  },
  goWord: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.night },
});
