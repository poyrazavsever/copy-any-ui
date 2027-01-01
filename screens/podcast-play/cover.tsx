import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import type { Show } from "./data";

type Props = { show: Show; size: number; radius?: number };

/** A cover: one ground, two flat shapes. */
export function Cover({ show, size, radius = 0 }: Props) {
  return (
    <View
      aria-hidden
      style={[styles.cover, { width: size, backgroundColor: show.ground, borderRadius: radius }]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        {show.shapes.map((shape) => (
          <Path key={shape.d} d={shape.d} fill={shape.fill} />
        ))}
      </Svg>
    </View>
  );
}

const ROUND = Math.PI * 2;

type WideProps = { show: Show; height: number; radius?: number; on?: boolean };

/**
 * The same cover across the whole width it gets, its shapes moving as if the voice pushed them.
 * Still when nobody speaks.
 */
export function TalkingCover({ show, height, radius = 0, on = false }: WideProps) {
  const still = useReducedMotion();
  const time = useSharedValue(0);
  const loud = useSharedValue(0);
  const moving = on && !still;

  useEffect(() => {
    loud.set(withTiming(moving ? 1 : 0, { duration: 500 }));
    if (!moving) return;
    // Whole rounds only, so the loop has no seam.
    time.set(0);
    time.set(withRepeat(withTiming(ROUND, { duration: 9000, easing: Easing.linear }), -1));
    return () => cancelAnimation(time);
  }, [moving, loud, time]);

  const upper = useAnimatedStyle(() => {
    const t = time.get();
    const voice = Math.sin(t * 9) * 0.6 + Math.sin(t * 16) * 0.4;
    return {
      transform: [
        { translateY: `${voice * loud.get() * 2.4}%` },
        { rotate: `${Math.sin(t * 4) * loud.get() * 5}deg` },
      ],
    };
  });
  const lower = useAnimatedStyle(() => {
    const t = time.get();
    return {
      transform: [
        { translateY: `${Math.sin(t * 9 + 1) * loud.get() * 1.6}%` },
        { rotate: `${Math.sin(t * 4 - 0.5) * loud.get() * 3.5}deg` },
      ],
    };
  });

  return (
    <View
      aria-hidden
      style={[styles.wide, { height, backgroundColor: show.ground, borderRadius: radius }]}
    >
      <View style={{ width: height, height }}>
        {show.shapes.map((shape, i) => (
          <Animated.View key={shape.d} style={[styles.layer, i === 0 ? upper : lower]}>
            {/* Drawn larger than the cover, so a shape that runs off the edge keeps doing so. */}
            <Svg width="100%" height="100%" viewBox="-25 -25 150 150">
              <Path d={shape.d} fill={shape.fill} />
            </Svg>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { aspectRatio: 1, overflow: "hidden" },
  wide: { alignItems: "center", overflow: "hidden" },
  layer: { position: "absolute", left: "-25%", top: "-25%", width: "150%", height: "150%" },
});
