import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import type { Plan } from "./data";
import { colors } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CORNER = 20;

type Point = [number, number];
const far = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** The point `by` along the way from a to b. */
const along = (a: Point, b: Point, by: number): Point => {
  const share = Math.min(0.5, by / far(a, b));
  return [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];
};

/** Street corners with the edge taken off. */
function streets(points: Point[]) {
  let d = "";
  let long = 0;
  points.forEach((point, index) => {
    const before = points[index - 1];
    const after = points[index + 1];
    if (!before) d = `M${point.join(" ")}`;
    else if (!after) d += `L${point.join(" ")}`;
    else {
      const turn = along(point, before, CORNER).join(" ");
      d += `L${turn}Q${point.join(" ")} ${along(point, after, CORNER).join(" ")}`;
    }
    if (before) long += far(before, point);
  });
  return { d, long };
}

/** Today's way, drawn from the front door each time you pick another run. */
export function Route({ plan }: { plan: Plan }) {
  const still = useReducedMotion();
  const drawn = useSharedValue(1);
  const shown = useRef(plan.id);
  const { d, long } = streets(plan.route);
  const [x, y] = plan.route[0] ?? [0, 0];

  useEffect(() => {
    if (shown.current === plan.id) return;
    shown.current = plan.id;
    if (still) return;
    drawn.set(0);
    drawn.set(withTiming(1, { duration: 800, easing: Easing.inOut(Easing.cubic) }));
  }, [plan.id, still, drawn]);

  const line = useAnimatedProps(() => ({ strokeDashoffset: long * (1 - drawn.get()) }));

  return (
    <View aria-hidden style={styles.map}>
      <Svg width="100%" height="100%" viewBox="0 0 340 220">
        <AnimatedPath
          animatedProps={line}
          d={d}
          fill="none"
          stroke={colors.cobalt}
          strokeWidth={13}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={[long, long]}
        />
        <Circle cx={x} cy={y} r={15} fill={colors.orange} stroke={colors.white} strokeWidth={5} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ map: { flex: 1, minHeight: 130 } });
