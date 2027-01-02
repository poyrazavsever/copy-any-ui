import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import type { Item } from "./data";
import { Line } from "./line";
import { colors, fonts, tight } from "./theme";

type Props = {
  name: string;
  items: Item[];
  /** You are in this aisle: it is the first one with something left to get. */
  here: boolean;
  first: string[];
  onDone: (key: string, done: boolean) => void;
};

export function Aisle({ name, items, here, first, onDone }: Props) {
  const still = useReducedMotion();
  const lit = useSharedValue(here ? 1 : 0);

  useEffect(() => {
    const to = here ? 1 : 0;
    // The strike gets to the end of its word before the green moves on.
    lit.set(still ? to : withDelay(260, withTiming(to, { duration: 320 })));
  }, [here, still, lit]);

  const ground = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(lit.get(), [0, 1], [colors.white, colors.spinach]),
  }));
  const heading = useAnimatedStyle(() => ({
    color: interpolateColor(lit.get(), [0, 1], [colors.spinach, colors.onSpinach]),
  }));

  return (
    <Animated.View style={[styles.aisle, ground]}>
      <Animated.Text role="heading" aria-level={2} style={[styles.name, heading]}>
        {name}
      </Animated.Text>
      {items.map((item) => (
        <Line
          key={item.key}
          item={item}
          lit={lit}
          fresh={!first.includes(item.key)}
          onDone={(done) => onDone(item.key, done)}
        />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  aisle: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 12 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, paddingBottom: 2 },
});
