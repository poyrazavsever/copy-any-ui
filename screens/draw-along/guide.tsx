import { type ReactNode, useEffect, useMemo } from "react";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Circle, Path } from "react-native-svg";
import { even, lengthOf, type Point, toPath } from "./line";
import { colors, PEN } from "./theme";

const Line = Animated.createAnimatedComponent(Path);
const Dot = Animated.createAnimatedComponent(Circle);
const DOT = 7;

type Props = {
  line: Point[];
  /** Is there at once, without the red dot showing the way. */
  calm: boolean;
  /** What was drawn before: over the guide, under the dot. */
  children: ReactNode;
};

/**
 * The line to follow. The red dot runs along it once to show the way, then waits at the start.
 * `run` goes 0 to 1 with the line, and 1 to 2 while the dot changes places.
 */
export function Guide({ line, calm, children }: Props) {
  const still = useReducedMotion() || calm;
  const run = useSharedValue(still ? 2 : 0);
  const { marks, long, d } = useMemo(
    () => ({ marks: even(line, 3), long: lengthOf(line) + 2, d: toPath(line) }),
    [line],
  );

  useEffect(() => {
    if (still) return;
    const duration = 700 + long * 1.6;
    run.set(withTiming(2, { duration, easing: Easing.inOut(Easing.quad) }));
  }, [still, long, run]);

  const shown = useAnimatedProps(() => ({
    strokeDashoffset: long * (1 - Math.min(run.get() / 1.4, 1)),
  }));
  const dot = useAnimatedProps(() => {
    const way = Math.min(run.get() / 1.4, 1);
    const leaving = run.get() < 1.7;
    const [x, y] = marks[leaving ? Math.round(way * (marks.length - 1)) : 0];
    const full = leaving ? Math.min((1.7 - run.get()) / 0.3, 1) : (run.get() - 1.7) / 0.3;
    return { cx: x, cy: y, r: DOT * Math.max(full, 0) };
  });

  return (
    <>
      <Line
        animatedProps={shown}
        d={d}
        fill="none"
        stroke={colors.guide}
        strokeWidth={PEN}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={[long, long]}
      />
      {children}
      <Dot animatedProps={dot} fill={colors.vermilion} />
    </>
  );
}
