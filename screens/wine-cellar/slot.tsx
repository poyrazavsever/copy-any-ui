import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import type { Wine } from "./data";
import { colors, glass } from "./theme";

type Props = {
  wine: Wine;
  place: string;
  wide: number;
  tall: number;
  picked: boolean;
  /** Opened: nothing lies here any more. */
  empty: boolean;
  onPick: () => void;
};

/** One place in the rack: a bottle seen from the front, or the hollow it left. */
export function Slot({ wine, place, wide, tall, picked, empty, onPick }: Props) {
  const still = useReducedMotion();
  const gone = picked || empty;
  const out = useSharedValue(gone ? 1 : 0);
  const size = wide * 0.86;

  useEffect(() => {
    const to = gone ? 1 : 0;
    out.set(
      still ? to : withTiming(to, { duration: gone ? 260 : 380, easing: Easing.out(Easing.quad) }),
    );
  }, [gone, still, out]);

  // It comes towards you as it leaves the rack, and settles back the same way.
  const leave = useAnimatedStyle(() => ({
    opacity: 1 - out.get(),
    transform: [{ scale: 1 + out.get() * 0.3 }],
  }));

  const box = { width: wide, height: tall };
  if (empty) return <View aria-hidden style={box} />;

  return (
    <Pressable
      role="radio"
      aria-checked={picked}
      aria-label={`${wine.maker}, ${wine.grape} ${wine.year}, ${place}`}
      onPress={onPick}
      style={box}
    >
      <Animated.View style={[styles.round, { left: (wide - size) / 2, bottom: 6 }, leave]}>
        <Svg width={size} height={size} viewBox="-0.6 -0.6 61.2 61.2">
          <Circle cx={30} cy={30} r={30} fill={glass[wine.glass]} />
          <Path
            d="M8 27A22.5 22.5 0 0 1 24 8.5"
            stroke="#FFFFFF"
            strokeOpacity={0.4}
            strokeWidth={2.5}
            strokeLinecap="round"
            fill="none"
          />
          <Circle cx={30} cy={30} r={17.5} fill={colors.ink} fillOpacity={0.22} />
          <Circle cx={30} cy={30} r={15.5} fill={wine.cap} />
          <Circle cx={30} cy={30} r={8} stroke={wine.ring} strokeWidth={2.5} fill="none" />
        </Svg>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({ round: { position: "absolute" } });
