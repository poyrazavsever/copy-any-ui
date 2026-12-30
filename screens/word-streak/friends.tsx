import { Image } from "expo-image";
import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FRIENDS, GOAL, type Runner, YOUR_ANIMAL } from "./data";
import { colors, fonts, tight } from "./theme";

/** The ranking as a race: the further right the animal, the more points this week. */
export function Friends({ points }: { points: number }) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const you: Runner = { id: "you", name: "You", points, ...YOUR_ANIMAL };
  const runners = [you, ...FRIENDS].sort((a, b) => b.points - a.points);
  const place = runners.indexOf(you);
  const ahead = runners[place - 1];

  return (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + (height < 640 ? 12 : 20) }]}
    >
      <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        {ahead ? `${ahead.points - points} behind ${ahead.name}` : "You’re in front"}
      </Text>
      <Text style={styles.more}>First to {GOAL} points, or furthest by Sunday</Text>
      <View style={styles.lanes}>
        {runners.map((runner, index) => (
          <Lane key={runner.id} runner={runner} place={index + 1} mine={runner.id === "you"} />
        ))}
      </View>
    </ScrollView>
  );
}

function Lane({ runner, place, mine }: { runner: Runner; place: number; mine: boolean }) {
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const tall = Math.min(96, height * (height < 640 ? 0.08 : 0.108));
  const long = Math.min(tall * runner.ratio, 118);
  const share = Math.min(1, runner.points / GOAL);
  const run = useSharedValue(still ? 1 : 0.55);
  useEffect(() => {
    const ease = { duration: 900, easing: Easing.out(Easing.cubic) };
    run.set(still ? 1 : withDelay(place * 70, withTiming(1, ease)));
  }, [still, place, run]);
  const move = useAnimatedStyle(() => ({
    transform: [{ translateX: run.get() * share * (width - 48 - long) }],
  }));

  return (
    <View
      role="img"
      aria-label={`${place}. ${runner.name}, ${runner.points} points`}
      style={[styles.lane, mine && styles.mine]}
    >
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.3} style={styles.place}>
          {place}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.name}>
          {runner.name}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.points}>
          {runner.points}
        </Text>
      </View>
      <Animated.View style={move}>
        <Image
          source={runner.picture}
          alt=""
          contentFit="contain"
          contentPosition="bottom"
          style={{ width: long, height: tall }}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.paper },
  page: { flexGrow: 1 },
  title: {
    ...tight,
    paddingHorizontal: 24,
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  more: {
    ...tight,
    marginTop: 4,
    paddingHorizontal: 24,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.inkSoft,
  },
  lanes: { flexGrow: 1, marginTop: 16 },
  lane: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingTop: 12,
    paddingBottom: 8,
    paddingHorizontal: 24,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  mine: { backgroundColor: colors.sun, borderTopColor: colors.sun },
  words: { flexDirection: "row", alignItems: "baseline", gap: 10 },
  place: { ...tight, width: 16, fontFamily: fonts.medium, fontSize: 18, color: colors.ink },
  name: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 18, color: colors.ink },
  points: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 18,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
