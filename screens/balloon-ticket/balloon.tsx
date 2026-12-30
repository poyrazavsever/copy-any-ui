import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from "react-native-reanimated";

/** Width of the picture for each point of height. */
export const BALLOON = 414 / 633;

/** Hangs in the air and goes up a little when `up`. */
export function Balloon({ height, up }: { height: number; up: boolean }) {
  const still = useReducedMotion();
  const sway = useSharedValue(0);
  const lift = useSharedValue(0);

  useEffect(() => {
    if (still) return;
    const slow = { duration: 2800, easing: Easing.inOut(Easing.sin) };
    sway.set(
      withTiming(1, { ...slow, duration: 1400 }, () => {
        sway.set(withRepeat(withTiming(-1, slow), -1, true));
      }),
    );
    return () => cancelAnimation(sway);
  }, [still, sway]);

  useEffect(() => {
    const to = up ? 1 : 0;
    lift.set(still ? to : withSpring(to, { stiffness: 38, damping: 11, mass: 1.2 }));
  }, [up, still, lift]);

  const air = useAnimatedStyle(() => ({
    transform: [
      { translateY: sway.get() * height * 0.014 - lift.get() * height * 0.07 },
      { rotate: `${sway.get() * 0.9}deg` },
    ],
  }));

  return (
    <Animated.View style={[{ width: height * BALLOON, height }, air]}>
      <Image alt="" source={require("./pictures/balloon.webp")} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}
