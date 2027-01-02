import { Image } from "expo-image";
import { Check, Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { goodOf, type Usual, WEEK } from "./data";
import { colors, fonts, tight } from "./theme";

const TALL = 52;
const FOOD = 64;

type Props = {
  one: Usual;
  index: number;
  state: "off" | "list" | "basket";
  onPress: () => void;
};

/** A week as a lane: the food stands on the day it runs out. On the list, it makes it to Saturday. */
export function Lane({ one, index, state, onPress }: Props) {
  const still = useReducedMotion();
  const good = goodOf(one.id);
  const on = state !== "off";
  const reach = on ? 1 : Math.min(1, one.left / WEEK);
  const [width, setWidth] = useState(0);
  const at = useSharedValue(reach);
  const safe = useSharedValue(reach === 1 ? 1 : 0);

  useEffect(() => {
    if (still) {
      at.set(reach);
      safe.set(reach === 1 ? 1 : 0);
      return;
    }
    const ease = { duration: 520, easing: Easing.bezier(0.3, 0, 0.1, 1) };
    at.set(withDelay(index * 70, withTiming(reach, ease)));
    safe.set(withDelay(index * 70, withTiming(reach === 1 ? 1 : 0, ease)));
  }, [reach, index, still, at, safe]);

  // Even on day zero the food stands fully inside the lane.
  const fill = useAnimatedStyle(() => ({
    width: FOOD + at.get() * Math.max(0, width - FOOD),
    backgroundColor: interpolateColor(safe.get(), [0, 1], [colors.tomato, colors.spinach]),
  }));

  const time = `${one.left} of ${one.lasts} days left`;
  const note = state === "list" ? "On the list" : state === "basket" ? "In the basket" : time;
  return (
    <View style={styles.row}>
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.25} style={styles.name}>
          {good.name}
        </Text>
        <Text aria-live="polite" maxFontSizeMultiplier={1.25} style={styles.note}>
          {note}
        </Text>
      </View>
      <View style={styles.line}>
        <View
          aria-hidden
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          style={styles.lane}
        >
          {width > 0 && (
            <Animated.View style={[styles.fill, fill]}>
              <Image source={good.picture} alt="" contentFit="contain" style={styles.food} />
            </Animated.View>
          )}
        </View>
        <Pressable
          role="checkbox"
          aria-checked={on}
          aria-disabled={state === "basket"}
          disabled={state === "basket"}
          aria-label={`${good.name} on the list, ${time}`}
          onPress={onPress}
          style={({ pressed }) => [styles.add, pressed && { opacity: 0.5 }]}
        >
          {on ? (
            <Check size={26} strokeWidth={3} color={colors.spinach} />
          ) : (
            <Plus size={26} strokeWidth={2.8} color={colors.tomato} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingBottom: 20, gap: 8 },
  words: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
    paddingRight: 60,
  },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 21, color: colors.ink },
  note: { ...tight, flexShrink: 1, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
  line: { flexDirection: "row", alignItems: "center", gap: 12 },
  lane: { flex: 1, height: TALL, borderRadius: TALL / 2, backgroundColor: colors.pale },
  fill: { height: TALL, alignItems: "flex-end", borderRadius: TALL / 2 },
  food: { width: FOOD, height: FOOD, marginTop: (TALL - FOOD) / 2 },
  add: { width: 48, height: 52, alignItems: "center", justifyContent: "center" },
});
