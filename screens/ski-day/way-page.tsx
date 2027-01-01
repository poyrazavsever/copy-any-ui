import { RotateCcw } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import {
  Easing,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { clock, NOW, SPOTS, type Spot } from "./data";
import { Back } from "./parts";
import { colors, fonts, tight } from "./theme";
import { findWay, minutesOf, type Wish } from "./way";
import { WayMap } from "./way-map";
import { WaySteps } from "./way-steps";

type Props = {
  from: Spot;
  to: Spot;
  onSpots: (from: Spot, to: Spot) => void;
  onBack: () => void;
};

const STEP = 620;

export function WayPage({ from, to, onSpots, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const [wish, setWish] = useState<Wish>("easiest");
  const [end, setEnd] = useState<"from" | "to">("from");
  const steps = useMemo(() => findWay(from, to, wish), [from, to, wish]);
  const count = steps.length;

  // How many steps are lit, with a part of the next one. The first stands there from the start.
  const at = useSharedValue(still ? count : 1);
  const [lit, setLit] = useState(still ? count : 1);
  const play = (first: number) => {
    at.set(first);
    if (still) at.set(count);
    else at.set(withTiming(count, { duration: (count - first) * STEP, easing: Easing.linear }));
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new way plays once, from its start
  useEffect(() => play(1), [steps]);
  useAnimatedReaction(
    () => Math.ceil(at.get() - 0.15),
    (now, before) => {
      if (now !== before) scheduleOnRN(setLit, now);
    },
  );

  const pick = (spot: Spot) => {
    // Picking the other end swaps the two.
    if (end === "from") onSpots(spot, spot === to ? from : to);
    else onSpots(spot === from ? to : from, spot);
    setEnd(end === "from" ? "to" : "from");
  };
  const minutes = minutesOf(steps);
  const title = Math.min(width * 0.125, 52);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View style={[styles.bar, { paddingTop: insets.top + 4 }]}>
          <Back color={colors.snow} onPress={onBack} />
          <View role="radiogroup" aria-label="Which way" style={styles.wishes}>
            {(["easiest", "quickest"] as const).map((one) => (
              <Pressable
                key={one}
                role="radio"
                aria-checked={one === wish}
                onPress={() => setWish(one)}
                style={[styles.wish, one === wish && { backgroundColor: colors.snow }]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.wishWord, one === wish && { color: colors.deep }]}
                >
                  {one === "easiest" ? "Easiest" : "Quickest"}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View role="radiogroup" aria-label="Which end to change" style={styles.ends}>
          {(["from", "to"] as const).map((one) => (
            <Pressable
              key={one}
              role="radio"
              aria-checked={one === end}
              aria-label={`${one === "from" ? "From" : "To"} ${SPOTS[one === "from" ? from : to].name}`}
              onPress={() => setEnd(one)}
              style={[styles.end, one === end && { borderBottomColor: colors.pink }]}
            >
              <Text maxFontSizeMultiplier={1.1} style={styles.endWord}>
                {one === "from" ? "From" : "To"}
              </Text>
              <Text
                maxFontSizeMultiplier={1.05}
                style={[styles.spot, { fontSize: title * 0.74, lineHeight: title * 0.86 }]}
              >
                {SPOTS[one === "from" ? from : to].name}
              </Text>
            </Pressable>
          ))}
        </View>
        <WayMap width={width} steps={steps} at={at} from={from} to={to} onPick={pick} />
        <View style={[styles.way, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View role="heading" aria-live="polite" style={styles.sum}>
            <Text
              maxFontSizeMultiplier={1.1}
              style={[styles.title, { fontSize: title, lineHeight: title * 1.06 }]}
            >
              {minutes} min
            </Text>
            <Text maxFontSizeMultiplier={1.1} style={styles.there}>
              there at {clock(NOW.clock + minutes)}
            </Text>
            <Pressable
              role="button"
              aria-label="Show the way again"
              onPress={() => play(0)}
              style={({ pressed }) => [styles.again, pressed && { opacity: 0.85 }]}
            >
              <RotateCcw size={26} strokeWidth={2.6} color={colors.snow} />
            </Pressable>
          </View>
          <WaySteps steps={steps} lit={lit} low={height < 620} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.deep },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  wishes: {
    flexDirection: "row",
    backgroundColor: colors.deepSoft,
    borderRadius: 23,
  },
  wish: { minHeight: 46, justifyContent: "center", paddingHorizontal: 18, borderRadius: 23 },
  wishWord: { ...tight, fontFamily: fonts.strong, fontSize: 19, color: colors.snow },
  ends: { flexDirection: "row", gap: 16, marginTop: 8, paddingHorizontal: 20 },
  end: {
    flex: 1,
    minHeight: 60,
    paddingBottom: 6,
    borderBottomWidth: 4,
    borderBottomColor: colors.deepSoft,
  },
  endWord: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 21,
    color: colors.onDeepMuted,
  },
  spot: { ...tight, fontFamily: fonts.heavy, color: colors.snow },
  way: { flexGrow: 1, justifyContent: "center", paddingTop: 12, backgroundColor: colors.snow },
  sum: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
  },
  title: { ...tight, fontFamily: fonts.heavy, letterSpacing: -0.4, color: colors.deep },
  again: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.pinkDeep,
    borderRadius: 28,
  },
  there: {
    ...tight,
    flex: 1,
    marginTop: 8,
    fontFamily: fonts.strong,
    fontSize: 24,
    color: colors.deep,
  },
});
