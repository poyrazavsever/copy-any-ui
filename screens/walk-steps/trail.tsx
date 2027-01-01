import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors } from "./theme";

const SAMPLES = 72;

/** The middle of the trail and half its width, `up` of the way from your feet to the horizon. */
function spot(up: number, width: number, height: number) {
  "worklet";
  // Far away the bends come closer together and the trail gets thin.
  const near = (1 - up) ** 1.25;
  const bend = Math.sin(up ** 0.8 * Math.PI * 3.1 + 2.9);
  return {
    x: width * (0.55 + bend * (0.07 + near * 0.27)),
    y: height * (1 - up),
    half: 5 + near * width * 0.095,
  };
}

function outline(width: number, height: number) {
  const points = Array.from({ length: SAMPLES + 1 }, (_, i) => spot(i / SAMPLES, width, height));
  const left = points.map((p) => `${(p.x - p.half).toFixed(1)} ${p.y.toFixed(1)}`);
  const right = points.map((p) => `${(p.x + p.half).toFixed(1)} ${p.y.toFixed(1)}`).reverse();
  return `M${[...left, ...right].join("L")}Z`;
}

type Props = { width: number; height: number; part: number };

/** A trail over the hill. The part you have walked today is filled from your feet up. */
export function Trail({ width, height, part }: Props) {
  const still = useReducedMotion();
  const at = useSharedValue(still ? part : 0);

  useEffect(() => {
    at.set(
      still
        ? part
        : withDelay(150, withTiming(part, { duration: 1500, easing: Easing.inOut(Easing.cubic) })),
    );
  }, [part, still, at]);

  const d = outline(width, height);
  const filled = useAnimatedStyle(() => ({ height: at.get() * height }));
  const head = useAnimatedStyle(() => {
    const { x, y, half } = spot(at.get(), width, height);
    return { transform: [{ translateX: x }, { translateY: y }, { scale: (half + 9) / 30 }] };
  });

  return (
    <View aria-hidden style={{ width, height }}>
      <Svg width={width} height={height}>
        <Path d={d} fill={colors.path} />
      </Svg>
      <Animated.View style={[styles.filled, { width }, filled]}>
        <Svg width={width} height={height} style={styles.foot}>
          <Path d={d} fill={colors.tangerine} />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.head, head]} />
    </View>
  );
}

const styles = StyleSheet.create({
  filled: { position: "absolute", bottom: 0, left: 0, overflow: "hidden" },
  foot: { position: "absolute", bottom: 0, left: 0 },
  head: {
    position: "absolute",
    top: -30,
    left: -30,
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 15,
    borderColor: colors.path,
    backgroundColor: colors.tangerine,
  },
});
