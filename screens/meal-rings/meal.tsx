import { Image } from "expo-image";
import { ArrowLeft, Minus, Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { count, kcal, type Meal, PORTION } from "./data";
import { Nutrient } from "./nutrient";
import { MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  meal: Meal;
  portions: number;
  onSave: (portions: number) => void;
  onBack: () => void;
};

export function MealPage({ meal, portions, onSave, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [amount, setAmount] = useState(portions);
  const plate = Math.min(width * 1.12, height * 0.51);
  const grow = useSharedValue(1);
  const wanted = 0.97 + amount * 0.03;

  // A bigger portion is a slightly bigger plate.
  useEffect(() => {
    grow.set(still ? wanted : withSpring(wanted, { stiffness: 220, damping: 16 }));
  }, [wanted, still, grow]);
  const size = useAnimatedStyle(() => ({ transform: [{ scale: grow.get() }] }));

  const change = (by: number) =>
    setAmount(Math.min(PORTION.max, Math.max(PORTION.min, amount + by)));

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.grow}>
        <View style={{ height: plate * 0.76 }}>
          <Animated.View
            style={[
              styles.plate,
              { width: plate, height: plate, top: -plate * 0.26, right: -plate * 0.22 },
              size,
            ]}
          >
            <Image alt="" source={meal.photo} style={StyleSheet.absoluteFill} />
          </Animated.View>
          <Pressable
            role="button"
            aria-label="Back"
            onPress={onBack}
            style={({ pressed }) => [
              styles.back,
              { top: insets.top + 6 },
              pressed && { opacity: 0.6 },
            ]}
          >
            <ArrowLeft size={24} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.words}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.name}>
            {meal.name}
          </Text>
          <View style={styles.row}>
            <Text role="status" maxFontSizeMultiplier={1.1} style={styles.kcal}>
              {count(kcal(meal, amount))}
              <Text style={styles.unit}> kcal</Text>
            </Text>
            <View style={styles.stepper}>
              <Key label="Less" off={amount <= PORTION.min} onPress={() => change(-PORTION.step)} />
              <Text
                aria-live="polite"
                aria-label={`${amount} portions`}
                maxFontSizeMultiplier={1.2}
                style={styles.amount}
              >
                {amount}×
              </Text>
              <Key label="More" off={amount >= PORTION.max} onPress={() => change(PORTION.step)} />
            </View>
          </View>
        </View>

        <View style={styles.nutrients}>
          <Nutrient name="Protein" grams={meal.protein * amount} color={colors.olive} />
          <Nutrient name="Carbs" grams={meal.carbs * amount} color={colors.oliveSoft} />
          <Nutrient name="Fat" grams={meal.fat * amount} color={colors.tomato} />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <MainButton label="Save to today" onPress={() => onSave(amount)} />
      </View>
    </View>
  );
}

function Key(props: { label: "Less" | "More"; off: boolean; onPress: () => void }) {
  const Icon = props.label === "Less" ? Minus : Plus;
  return (
    <Pressable
      role="button"
      aria-label={props.label}
      aria-disabled={props.off}
      disabled={props.off}
      onPress={props.onPress}
      style={({ pressed }) => [styles.key, (pressed || props.off) && { opacity: 0.4 }]}
    >
      <Icon size={22} strokeWidth={2.4} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  grow: { flexGrow: 1 },
  plate: { position: "absolute" },
  back: {
    position: "absolute",
    left: 20,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cream,
    borderRadius: 24,
  },
  words: { paddingHorizontal: 24 },
  name: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.9,
    color: colors.ink,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  kcal: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -0.6,
    color: colors.tomato,
  },
  unit: { fontSize: 18, letterSpacing: 0 },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.creamDeep,
    borderRadius: 26,
  },
  key: { width: 50, height: 52, alignItems: "center", justifyContent: "center" },
  amount: {
    ...tight,
    minWidth: 44,
    textAlign: "center",
    fontFamily: fonts.bold,
    fontSize: 20,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  nutrients: {
    flexGrow: 1,
    justifyContent: "space-evenly",
    gap: 10,
    paddingTop: 12,
    paddingHorizontal: 24,
  },
  foot: { paddingTop: 16, paddingHorizontal: 24 },
});
