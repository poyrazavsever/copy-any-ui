import { Image } from "expo-image";
import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { PET } from "./data";

/** Height of the mole for a width of 1. */
export const TALL = 297 / 176;

/** Each time `cheers` goes up, the mole hops twice and turns once all the way round. */
export function Mole({ width, cheers }: { width: number; cheers: number }) {
  const still = useReducedMotion();
  const before = useRef(cheers);
  // 0 to 1 is one whole round; the back shows in the middle half.
  const turn = useSharedValue(1);

  useEffect(() => {
    const more = cheers > before.current;
    before.current = cheers;
    if (!more || still) return;
    turn.set(0);
    turn.set(withTiming(1, { duration: 920, easing: Easing.linear }));
  }, [cheers, still, turn]);

  const jump = useAnimatedStyle(() => {
    const t = turn.get();
    const up = Math.abs(Math.sin(t * Math.PI * 2)) * interpolate(t, [0, 1], [1, 0.6]);
    // Flat feet for a moment at each landing.
    const land = Math.max(0, 1 - up * 4) * (t > 0 && t < 1 ? 1 : 0);
    return {
      transform: [
        { translateY: -up * width * 0.3 },
        { scaleX: (0.22 + 0.78 * Math.abs(Math.cos(t * Math.PI * 2))) * (1 + land * 0.06) },
        { scaleY: 1 - land * 0.08 },
      ],
    };
  });
  const isBack = (t: number) => {
    "worklet";
    return t > 0.25 && t < 0.75;
  };
  const front = useAnimatedStyle(() => ({ opacity: isBack(turn.get()) ? 0 : 1 }));
  const back = useAnimatedStyle(() => ({ opacity: isBack(turn.get()) ? 1 : 0 }));

  const size = { width, height: width * TALL };
  return (
    <Animated.View style={[styles.mole, size, jump]}>
      <Animated.View style={[StyleSheet.absoluteFill, front]}>
        <Image
          source={require("./pictures/front.webp")}
          alt={`${PET}, a mole in a striped woolly hat`}
          contentFit="contain"
          contentPosition="bottom"
          style={size}
        />
      </Animated.View>
      <Animated.View aria-hidden style={[StyleSheet.absoluteFill, back]}>
        <Image
          source={require("./pictures/back.webp")}
          alt=""
          contentFit="contain"
          contentPosition="bottom"
          style={size}
        />
      </Animated.View>
    </Animated.View>
  );
}

/** Standing still and looking to the left. */
export function QuietMole({ width }: { width: number }) {
  return (
    <View style={{ transform: [{ scaleX: -1 }] }}>
      <Image
        source={require("./pictures/front.webp")}
        alt=""
        contentFit="contain"
        style={{ width, height: width * TALL }}
      />
    </View>
  );
}

const styles = StyleSheet.create({ mole: { transformOrigin: "50% 100%" } });
