import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { clock, colorsOf, nameOf, type Plan, personOf } from "./data";
import { fonts, tight } from "./theme";

const HIGH = 38;
const GAP = 4;

type Props = {
  plan: Plan;
  /** False folds the bar away, because another person is chosen. */
  shown: boolean;
  /** How far the last hour of the day stands to the right, as a part of the row. */
  shift: number;
};

/** One plan. The later in the day it begins, the further to the right it starts. */
export function Bar({ plan, shown, shift }: Props) {
  const still = useReducedMotion();
  const open = useSharedValue(shown ? 1 : 0);
  useEffect(() => {
    const to = shown ? 1 : 0;
    const easing = Easing.bezier(0.3, 0, 0.1, 1);
    open.set(still ? to : withTiming(to, { duration: 320, easing }));
  }, [shown, still, open]);

  const fold = useAnimatedStyle(() => ({
    height: open.get() * (HIGH + GAP),
    opacity: open.get(),
    transform: [{ scaleX: 0.7 + open.get() * 0.3 }],
  }));
  const look = colorsOf(plan.who);
  const taker = plan.takes && personOf(plan.takes);
  const late = Math.min(1, Math.max(0, (plan.from - 7) / 12));

  return (
    <Animated.View
      aria-hidden={!shown}
      style={[styles.fold, { marginLeft: `${late * shift * 100}%` }, fold]}
    >
      <View style={[styles.bar, { backgroundColor: look.ground }]}>
        <Text maxFontSizeMultiplier={1.1} style={[styles.initial, { color: look.text }]}>
          {plan.who.map((id) => nameOf(id).charAt(0)).join("")}
        </Text>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { color: look.text }]}
        >
          {plan.title}
        </Text>
        <Text
          maxFontSizeMultiplier={1.1}
          style={[styles.time, taker && { paddingRight: 3 }, { color: look.text }]}
        >
          {clock(plan.from)}
        </Text>
        {taker && (
          <View style={[styles.taker, { backgroundColor: taker.ground }]}>
            <Text maxFontSizeMultiplier={1.1} style={[styles.letter, { color: taker.text }]}>
              {taker.name.charAt(0)}
            </Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fold: { overflow: "hidden", transformOrigin: "left" },
  bar: {
    height: HIGH,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    overflow: "hidden",
    paddingLeft: 12,
    borderRadius: 6,
  },
  initial: { ...tight, fontFamily: fonts.heavy, fontSize: 16, letterSpacing: 1 },
  title: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 16 },
  time: {
    ...tight,
    paddingRight: 12,
    fontFamily: fonts.body,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
  },
  taker: { width: 34, height: HIGH, alignItems: "center", justifyContent: "center" },
  letter: { ...tight, fontFamily: fonts.heavy, fontSize: 16 },
});
