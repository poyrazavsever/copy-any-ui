import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Mate, STARS_PER_STEP } from "./data";
import { MainButton, Stars } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  mate: Mate;
  quest: { name: string; steps: string[] };
  step: number;
  stars: number;
  onNext: () => void;
};

export function Quests({ mate, quest, step, stars, onNext }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const title = Math.min(width * 0.1, height * 0.05, 42);
  const scene = Math.min(width * 0.92, height * (height < 640 ? 0.36 : 0.41));
  const lift = useSharedValue(0);
  const task = quest.steps[step];

  const press = () => {
    if (task) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (!still) {
      const up = { duration: 170, easing: Easing.out(Easing.quad) };
      const down = { duration: 170, easing: Easing.in(Easing.quad) };
      // Two hops, the second one smaller: a step further.
      lift.set(
        withSequence(
          withTiming(1, up),
          withTiming(0, down),
          withTiming(0.5, up),
          withTiming(0, down),
        ),
      );
    }
    onNext();
  };

  const hop = useAnimatedStyle(() => ({
    transform: [
      { translateY: -lift.get() * scene * 0.12 },
      { rotate: `${lift.get() * 5}deg` },
      { scaleY: 1 + lift.get() * 0.04 },
    ],
  }));

  return (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]}
    >
      <View style={styles.head}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.2}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.14 }]}
        >
          {quest.name}
        </Text>
        <View style={styles.count}>
          <Stars count={stars} />
        </View>
      </View>

      {/* A low sun, one hill, and whoever walks with you. */}
      <View style={[styles.scene, { height: scene }]}>
        <View
          style={[
            styles.sun,
            {
              width: scene * 0.86,
              height: scene * 0.86,
              borderRadius: scene,
              backgroundColor: mate.sun,
            },
          ]}
        />
        <View
          style={[
            styles.hill,
            {
              width: width * 2.4,
              height: width * 2.4,
              borderRadius: width * 1.2,
              top: scene * 0.76,
            },
          ]}
        />
        <Animated.View style={[styles.mate, hop]}>
          <Image
            source={mate.picture}
            alt={`${mate.name}, walking this quest with you`}
            contentFit="contain"
            contentPosition="bottom"
            style={{ width: scene * 0.86, height: scene * 0.86 }}
          />
        </Animated.View>
      </View>

      <View style={styles.sheet}>
        <View
          role="progressbar"
          aria-label="Quest progress"
          accessibilityValue={{ min: 0, max: quest.steps.length, now: step }}
          style={styles.path}
        >
          {quest.steps.map((name, index) => (
            <Leg key={name} done={index < step} />
          ))}
        </View>
        <View style={styles.task} aria-live="polite">
          <Text style={styles.taskName}>{task ?? "You made it. All five done."}</Text>
          <Text style={styles.taskMore}>
            {task
              ? `Step ${step + 1} of ${quest.steps.length}, worth ${STARS_PER_STEP} stars`
              : `${quest.steps.length * STARS_PER_STEP} stars earned on the way`}
          </Text>
        </View>
        <MainButton label={task ? "I did it" : "Start the next quest"} onPress={press} />
      </View>
    </ScrollView>
  );
}

/** One leg of the way; it fills from the left once the step is done. */
function Leg({ done }: { done: boolean }) {
  const still = useReducedMotion();
  const full = useSharedValue(done ? 1 : 0);
  useEffect(() => {
    full.set(still ? Number(done) : withTiming(Number(done), { duration: 480 }));
  }, [done, still, full]);
  const fill = useAnimatedStyle(() => ({ width: `${full.get() * 100}%` }));
  return (
    <View style={styles.leg}>
      <Animated.View style={[styles.legFill, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1 },
  head: { flexDirection: "row", gap: 16, paddingHorizontal: 24 },
  title: { ...tight, flex: 1, fontFamily: fonts.bold, letterSpacing: -1.2, color: colors.cream },
  count: { paddingTop: 12 },
  scene: { flexGrow: 1, marginTop: 12, alignItems: "center", overflow: "hidden" },
  sun: { position: "absolute", top: 0 },
  hill: { position: "absolute", backgroundColor: colors.hill },
  mate: { position: "absolute", bottom: 0, transformOrigin: "50% 100%" },
  sheet: { paddingHorizontal: 24, paddingBottom: 20, backgroundColor: colors.hill },
  path: { flexDirection: "row", gap: 6, paddingTop: 14 },
  leg: {
    flex: 1,
    height: 8,
    overflow: "hidden",
    backgroundColor: "#5A4175",
    borderRadius: 4,
  },
  legFill: { height: 8, backgroundColor: colors.orange, borderRadius: 4 },
  task: { gap: 4, marginTop: 16, marginBottom: 18 },
  taskName: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 21,
    lineHeight: 28,
    color: colors.cream,
  },
  taskMore: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
});
