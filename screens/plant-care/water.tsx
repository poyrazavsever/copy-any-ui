import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors } from "./theme";

const SWELL = 13;
/** There is always a little water at the foot of the screen, and this much of it when it is enough. */
const LOW = 0.17;
const ENOUGH = 0.54;

type Props = {
  /** 0 is dry, 1 is just enough, more is too much. */
  level: SharedValue<number>;
  /** The wave only travels while water runs. */
  running: boolean;
  width: number;
  height: number;
};

/** One flat wave across the screen. It is two screens wide, so it can travel without a seam. */
export function Water({ level, running, width, height }: Props) {
  const drift = useSharedValue(0);

  useEffect(() => {
    if (!running) return;
    drift.set(0);
    drift.set(withRepeat(withTiming(1, { duration: 1500, easing: Easing.linear }), -1));
    return () => {
      cancelAnimation(drift);
      // Run out to where the wave looks the same as at the start.
      drift.set(withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) }));
    };
  }, [running, drift]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: -width * drift.get() },
      { translateY: height * (1 - LOW - level.get() * (ENOUGH - LOW)) - SWELL },
    ],
  }));

  const half = width / 2;
  const wave = `M0 ${SWELL}${` q${half / 2} ${-SWELL * 2} ${half} 0 t${half} 0`.repeat(2)} V${height} H0 Z`;

  return (
    <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip]}>
      <Animated.View style={[{ width: width * 2, height }, style]}>
        <Svg width={width * 2} height={height}>
          <Path d={wave} fill={colors.water} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ clip: { overflow: "hidden" } });
