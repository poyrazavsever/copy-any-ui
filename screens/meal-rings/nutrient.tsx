import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { MEALS, PORTION } from "./data";
import { colors, fonts, tight } from "./theme";

/** The longest bar there can be, so all bars on all meals use one scale. */
const MOST =
  PORTION.max * Math.max(...MEALS.flatMap((meal) => [meal.protein, meal.carbs, meal.fat]));

type Props = { name: string; grams: number; color: string };

/** Name, grams and a bar that follows the portion. */
export function Nutrient({ name, grams, color }: Props) {
  const still = useReducedMotion();
  const share = grams / MOST;
  const at = useSharedValue(share);

  useEffect(() => {
    at.set(still ? share : withTiming(share, { duration: 320, easing: Easing.out(Easing.cubic) }));
  }, [share, still, at]);
  const bar = useAnimatedStyle(() => ({ width: `${at.get() * 100}%` }));

  return (
    <View style={styles.nutrient}>
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.4} style={styles.name}>
          {name}
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={styles.grams}>
          {grams} g
        </Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.bar, { backgroundColor: color }, bar]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  nutrient: { gap: 7 },
  words: { flexDirection: "row", justifyContent: "space-between" },
  name: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 22, color: colors.ink },
  grams: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  track: { height: 10, backgroundColor: colors.creamDeep, borderRadius: 5 },
  bar: { height: 10, borderRadius: 5 },
});
