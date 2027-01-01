import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

/** A flower on its way from its field down to the sum. */
export type Fly = { id: number; picture: number; x: number; y: number; size: number };

type Props = { fly: Fly; to: { x: number; y: number }; onLanded: (id: number) => void };

export function Flight({ fly, to, onLanded }: Props) {
  const way = useSharedValue(0);
  useEffect(() => {
    way.set(
      withTiming(1, { duration: 480, easing: Easing.bezier(0.4, 0, 0.5, 1) }, (done) => {
        "worklet";
        if (done) scheduleOnRN(onLanded, fly.id);
      }),
    );
    // One flight for one tap; the picture does not turn round on its way.
  }, [way, fly.id, onLanded]);
  const move = useAnimatedStyle(() => {
    const t = way.get();
    return {
      opacity: interpolate(t, [0, 0.8, 1], [1, 1, 0]),
      transform: [
        { translateX: fly.x + (to.x - fly.x) * t },
        // First a small lift, then down.
        { translateY: fly.y + (to.y - fly.y) * t * t - Math.sin(t * Math.PI) * 46 },
        { scale: interpolate(t, [0, 0.25, 1], [1, 1.12, 0.4]) },
        { rotate: `${t * 28}deg` },
      ],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      aria-hidden
      style={[styles.fly, { width: fly.size, height: fly.size }, move]}
    >
      <Image source={fly.picture} alt="" contentFit="contain" style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ fly: { position: "absolute", top: 0, left: 0 } });
