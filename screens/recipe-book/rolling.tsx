import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import type { Dish } from "./data";
import { Plate } from "./parts";
import { colors, fonts, tight } from "./theme";

type PlateProps = { dish: Dish; index: number; size: number; place: SharedValue<number> };

/** Turns as it travels, the way a plate would roll along the edge of a table. */
export function RollingPlate({ dish, index, size, place }: PlateProps) {
  const { width } = useWindowDimensions();
  const step = Math.max(width, size) * 1.06;
  const roll = useAnimatedStyle(() => {
    const away = (index - place.get()) * step;
    return { transform: [{ translateX: away }, { rotate: `${away / (size / 2)}rad` }] };
  });
  return (
    <View style={styles.centre}>
      <Animated.View style={[{ width: size, height: size }, roll]}>
        <Plate dish={dish} size={size} />
      </Animated.View>
    </View>
  );
}

type TitleProps = { dish: Dish; index: number; on: boolean; place: SharedValue<number> };

/** All titles lie on top of each other; the one of the middle plate is the one you read. */
export function Title({ dish, index, on, place }: TitleProps) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.13, height * 0.066);
  const fade = useAnimatedStyle(() => {
    const away = index - place.get();
    return {
      opacity: Math.max(0, 1 - Math.abs(away) * 2.4),
      transform: [{ translateX: away * 60 }],
    };
  });
  return (
    <Animated.View
      aria-hidden={!on}
      aria-live={on ? "polite" : "off"}
      // The first title holds the height of two lines for all of them.
      style={[styles.title, index > 0 && styles.over, fade]}
    >
      <Text
        role="heading"
        maxFontSizeMultiplier={1.1}
        style={[styles.name, { fontSize: size, lineHeight: size * 1.06, maxWidth: size * 7.4 }]}
      >
        {dish.name}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.facts}>
        {`${dish.minutes} minutes, ${dish.level}`}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  centre: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  title: { paddingHorizontal: 22 },
  over: { position: "absolute", top: 0, right: 0, left: 0 },
  name: { ...tight, fontFamily: fonts.display, letterSpacing: -0.4, color: colors.olive },
  facts: {
    ...tight,
    marginTop: 10,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 23,
    color: colors.olive,
  },
});
