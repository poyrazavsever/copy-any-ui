import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
export const LOOP = { width: 320, height: 150 };
/** Street corners of the walk, which ends where it began. */
const CORNERS = [
  { x: 14, y: 134 },
  { x: 14, y: 16 },
  { x: 176, y: 16 },
  { x: 176, y: 76 },
  { x: 306, y: 76 },
  { x: 306, y: 134 },
];
const BEND = 26;
type Point = { x: number; y: number };

/** The walk as many short steps, with the distance covered at each of them. */
const STEPS = (() => {
  const between = (a: Point, b: Point, t: number) => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  });
  const points = CORNERS.flatMap((corner, index) => {
    const before = CORNERS[(index + CORNERS.length - 1) % CORNERS.length];
    const after = CORNERS[(index + 1) % CORNERS.length];
    const near = (to: Point) =>
      between(corner, to, BEND / Math.hypot(to.x - corner.x, to.y - corner.y));
    const [enter, leave] = [near(before), near(after)];
    return Array.from({ length: 11 }, (_, i) =>
      between(between(enter, corner, i / 10), between(corner, leave, i / 10), i / 10),
    );
  });
  let far = 0;
  return [...points, points[0]].map((point, index, all) => {
    const last = all[index - 1] ?? point;
    far += Math.hypot(point.x - last.x, point.y - last.y);
    return { ...point, far };
  });
})();
const LENGTH = STEPS[STEPS.length - 1].far;
const ROUTE = `M${STEPS.map((step) => `${step.x.toFixed(1)} ${step.y.toFixed(1)}`).join("L")}`;

type Props = { left: number; total: number; running: boolean };

/** Once around the block: the dot is where you are in the two minutes. */
export function Walk({ left, total, running }: Props) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const scale = width / LOOP.width;
  const done = useSharedValue(1 - left / total);

  useEffect(() => {
    const to = 1 - left / total;
    if (still || !running) done.set(to);
    // One second at a time, so the dot can never drift away from the clock.
    else done.set(withTiming(to, { duration: 1000, easing: Easing.linear }));
    return () => cancelAnimation(done);
  }, [left, total, running, still, done]);

  const trail = useAnimatedProps(() => ({ strokeDashoffset: LENGTH * (1 - done.get()) }));
  const dot = useAnimatedStyle(() => {
    const far = done.get() * LENGTH;
    let i = 1;
    while (i < STEPS.length - 1 && STEPS[i].far < far) i++;
    const [a, b] = [STEPS[i - 1], STEPS[i]];
    const t = Math.min(1, Math.max(0, (far - a.far) / (b.far - a.far)));
    return {
      transform: [
        { translateX: (a.x + (b.x - a.x) * t) * scale - 13 },
        { translateY: (a.y + (b.y - a.y) * t) * scale - 13 },
      ],
    };
  });

  return (
    <View
      aria-hidden
      style={styles.box}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${LOOP.width} ${LOOP.height}`}>
        <Path
          d={ROUTE}
          stroke={colors.coralDark}
          strokeWidth={12}
          strokeLinejoin="round"
          fill="none"
        />
        <AnimatedPath
          d={ROUTE}
          stroke={colors.deep}
          strokeWidth={12}
          strokeLinejoin="round"
          fill="none"
          strokeDasharray={[LENGTH, LENGTH]}
          animatedProps={trail}
        />
      </Svg>
      {width > 0 && <Animated.View style={[styles.dot, dot]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: "100%", aspectRatio: LOOP.width / LOOP.height },
  dot: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 26,
    height: 26,
    backgroundColor: colors.onDeep,
    borderWidth: 6,
    borderColor: colors.deep,
    borderRadius: 13,
  },
});
