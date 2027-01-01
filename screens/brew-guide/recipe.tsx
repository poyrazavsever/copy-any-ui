import { Image } from "expo-image";
import { Minus, Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HEAT, MOST, type Recipe } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

const SPRING = { stiffness: 170, damping: 22 };
/** Width of the picture of six beans for one point of height. */
const BEANS = 700 / 112;

type Props = { recipe: Recipe; onCups: (cups: number) => void; onStart: () => void };

/** Coffee and water side by side, as high as they weigh: one row of beans, and all that water. */
export function RecipePage({ recipe, onCups, onStart }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const numbers = { fontSize: Math.min(42, width * 0.105) };
  const still = useReducedMotion();
  const [room, setRoom] = useState(0);
  const { cups, water, coffee, ratio, grind } = recipe;

  const to = 0.3 + (cups / MOST) * 0.44;
  const tall = useSharedValue(to);
  useEffect(() => {
    tall.set(still ? to : withSpring(to, SPRING));
  }, [to, still, tall]);

  const waterHigh = useAnimatedStyle(() => ({ height: tall.get() * room }));
  const coffeeHigh = useAnimatedStyle(() => {
    const height = (tall.get() * room) / ratio;
    return { height, width: height * BEANS };
  });

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        onLayout={(event) => setRoom(Math.min(event.nativeEvent.layout.height - 12, width * 1.6))}
      >
        <View style={styles.body}>
          <View style={styles.left}>
            <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
              Filter coffee
            </Text>
            <View style={styles.stepper}>
              <Step label="One cup less" off={cups === 1} onPress={() => onCups(cups - 1)} />
              <Text
                aria-live="polite"
                aria-label={`${cups} ${cups === 1 ? "cup" : "cups"}`}
                maxFontSizeMultiplier={1.1}
                style={styles.cups}
              >
                {cups}
              </Text>
              <Step
                more
                label="One cup more"
                off={cups === MOST}
                onPress={() => onCups(cups + 1)}
              />
            </View>
            <Text maxFontSizeMultiplier={1.2} style={[styles.small, styles.word]}>
              {cups === 1 ? "cup" : "cups"}
            </Text>
            <View style={styles.grind}>
              <Text maxFontSizeMultiplier={1.2} style={styles.strong}>
                {grind.name}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.small}>
                {grind.like}
              </Text>
            </View>
            <View style={styles.coffee}>
              <Text maxFontSizeMultiplier={1} style={[styles.number, numbers]}>
                {coffee} g
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.small}>
                coffee, 1 to {ratio}
              </Text>
              <Animated.View style={[styles.beans, coffeeHigh]}>
                <Image source={require("./pictures/beans.webp")} alt="" style={styles.fill} />
              </Animated.View>
            </View>
          </View>
          <Animated.View style={[styles.water, waterHigh]}>
            <Text maxFontSizeMultiplier={1} style={[styles.number, numbers, styles.onPetrol]}>
              {water} g
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={[styles.small, styles.onPetrol]}>
              water, {HEAT}°
            </Text>
          </Animated.View>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button word="Start pouring" onPress={onStart} />
      </View>
    </View>
  );
}

type StepProps = { more?: boolean; label: string; off: boolean; onPress: () => void };

function Step({ more, label, off, onPress }: StepProps) {
  const Icon = more ? Plus : Minus;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, (pressed || off) && { opacity: 0.4 }]}
    >
      <Icon size={22} strokeWidth={3} color={colors.petrol} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  body: { flexGrow: 1, flexDirection: "row", alignItems: "flex-end", paddingTop: 12, gap: 12 },
  left: { flex: 1, alignSelf: "stretch", paddingLeft: 24 },
  title: {
    ...tight,
    letterSpacing: -1,
    fontFamily: fonts.big,
    fontSize: 42,
    lineHeight: 44,
    color: colors.petrol,
  },
  stepper: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 18 },
  cups: {
    ...tight,
    width: 50,
    textAlign: "center",
    fontFamily: fonts.big,
    fontSize: 40,
    lineHeight: 50,
    color: colors.petrol,
  },
  step: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.mist,
  },
  /** Under the number, as wide as the stepper. */
  word: { width: 150, textAlign: "center" },
  grind: { marginTop: 18 },
  strong: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 20,
    lineHeight: 26,
    color: colors.petrol,
  },
  small: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.muted },
  coffee: { marginTop: "auto", paddingTop: 16 },
  number: {
    ...tight,
    letterSpacing: -1,
    fontFamily: fonts.big,
    fontSize: 42,
    lineHeight: 48,
    color: colors.copper,
  },
  beans: { marginTop: 10 },
  fill: { flex: 1 },
  water: {
    width: "42%",
    overflow: "hidden",
    paddingTop: 20,
    paddingHorizontal: 20,
    borderTopLeftRadius: 32,
    backgroundColor: colors.petrol,
  },
  onPetrol: { color: colors.white },
  foot: { paddingHorizontal: 20, paddingTop: 16 },
});
