import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Line, Path } from "react-native-svg";
import { GAUGES, WOUND } from "./data";

/** Room above and below the string for the bend and the shiver. */
export const SWING = 120;
const Wire = Animated.createAnimatedComponent(Path);

type Props = {
  string: number;
  width: number;
  /** Too low hangs down, too high is pulled up, 0 is straight. */
  cents: number;
  /** Goes up by one each time the string is played, and it shivers. */
  plays: number;
  /** The colour it has, and the colour of the gaps in its winding. */
  color: string;
  gap: string;
  /** The line it should lie on. Only shown for the string you are on. */
  aim?: string;
};

/** One real string: as thick as it is, wound if it is wound. */
export function GuitarString({ string, width, cents, plays, color, gap, aim }: Props) {
  const still = useReducedMotion();
  const thick = GAUGES[string] ?? 3;
  const to = (-cents / 40) * 34;
  const bend = useSharedValue(to);
  const ring = useSharedValue(0);
  const last = useSharedValue(plays);

  useEffect(() => {
    bend.set(still ? to : withSpring(to, { stiffness: 90, damping: 14 }));
  }, [to, still, bend]);
  useEffect(() => {
    if (plays === last.get()) return;
    last.set(plays);
    if (still) return;
    ring.set(1);
    ring.set(withTiming(0, { duration: 1500, easing: Easing.linear }));
  }, [plays, still, ring, last]);

  const wire = useAnimatedProps(() => {
    const loud = ring.get();
    // It dies away like a real one: fast at first, then a long quiet tail.
    const middle = bend.get() + loud * loud * 13 * Math.sin((1 - loud) * 95);
    const y = SWING / 2;
    return { d: `M-10 ${y}Q${width / 2} ${y + middle * 2} ${width + 10} ${y}` };
  });

  return (
    <Svg width={width} height={SWING} style={styles.string}>
      {aim && (
        <Line
          x1={0}
          x2={width}
          y1={SWING / 2}
          y2={SWING / 2}
          stroke={aim}
          strokeWidth={1.5}
          strokeDasharray={[2, 7]}
        />
      )}
      <Wire animatedProps={wire} fill="none" stroke={color} strokeWidth={thick} />
      {string < WOUND && (
        <Wire
          animatedProps={wire}
          fill="none"
          stroke={gap}
          strokeWidth={thick}
          strokeDasharray={[1, 2.6]}
        />
      )}
    </Svg>
  );
}

const styles = StyleSheet.create({ string: { pointerEvents: "none" } });
