import { useEffect } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type { Wine } from "./data";
import { Bottle, SLIM } from "./glass";
import { colors } from "./theme";
import type { Match } from "./tonight";

type OneProps = { wine: Wine; tall: number; on: boolean; onPress: () => void };

/** The chosen bottle stands at full height, the other two a step back. */
function One({ wine, tall, on, onPress }: OneProps) {
  const still = useReducedMotion();
  const near = useSharedValue(on ? 1 : 0);

  useEffect(() => {
    near.set(still ? Number(on) : withTiming(on ? 1 : 0, { duration: 260 }));
  }, [on, still, near]);

  const step = useAnimatedStyle(() => ({
    transform: [{ scale: 0.78 + near.get() * 0.22 }],
  }));

  return (
    <Pressable
      role="radio"
      aria-checked={on}
      aria-label={`${wine.maker}, ${wine.grape} ${wine.year}`}
      onPress={onPress}
      style={{ width: Math.max(tall * SLIM, 44) }}
    >
      <Animated.View style={[styles.stand, step]}>
        <Bottle wine={wine} tall={tall} />
      </Animated.View>
    </Pressable>
  );
}

type Props = { matches: Match[]; chosen: string; onChoose: (wine: string) => void };

export function Trio({ matches, chosen, onChoose }: Props) {
  const { width, height } = useWindowDimensions();
  const tall = Math.min(height * (height < 620 ? 0.28 : 0.345), width * 0.84);

  return (
    <View role="radiogroup" aria-label="Bottles that fit" style={styles.shelf}>
      {matches.map(({ wine }) => (
        <One
          key={wine.id}
          wine={wine}
          tall={tall}
          on={wine.id === chosen}
          onPress={() => onChoose(wine.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  shelf: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    paddingHorizontal: 12,
    borderBottomWidth: 2,
    borderBottomColor: colors.ink,
  },
  stand: { alignItems: "center", transformOrigin: "bottom" },
});
