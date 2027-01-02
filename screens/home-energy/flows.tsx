import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedProps,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { NOW } from "./data";
import { colors } from "./theme";

const MovingPath = Animated.createAnimatedComponent(Path);
const EDGE = 24;
/** House, battery and pole are all this wide and high. */
const END = { wide: 60, high: 52 };
const PULSE = { on: 38, off: 78 };
const STEP = PULSE.on + PULSE.off;

type Props = { width: number; height: number; house: number; stored: number; sold: number };

/** One line for every 100 watts: count them and the sum is right. */
export function Flows({ width, height, house, stored, sold }: Props) {
  const still = useReducedMotion();
  const all = house + stored + sold;
  const sun = Math.min(78, width * 0.2, height * 0.21);
  const sunX = width - EDGE - sun;
  const sunY = sun + 18;
  const top = height - END.high;
  const column = (width - EDGE * 2) / 3;
  const gap = (sun * 1.5) / (all - 1);

  /** Where each line lands: spread over the thing it feeds. */
  const landings = [house, stored, sold].flatMap((count, place) => {
    const apart = Math.min(6, (END.wide - 6) / Math.max(1, count - 1));
    const middle = EDGE + column * place + END.wide / 2;
    return Array.from({ length: count }, (_, i) => middle + (i - (count - 1) / 2) * apart);
  });

  const from = useSharedValue(landings);
  const to = useSharedValue(landings);
  const turn = useSharedValue(1);
  const split = useSharedValue(house + stored);
  const run = useSharedValue(0);
  const goal = landings.join();

  // Another choice, even half-way: every line swings over from where it is.
  useEffect(() => {
    const next = goal.split(",").map(Number);
    const part = turn.get();
    from.set(from.get().map((x, i) => x + ((to.get()[i] ?? x) - x) * part));
    to.set(next);
    split.set(house + stored);
    turn.set(still ? 1 : 0);
    if (!still) turn.set(withTiming(1, { duration: 700, easing: Easing.inOut(Easing.cubic) }));
  }, [goal, house, stored, still, from, to, turn, split]);

  useEffect(() => {
    run.set(0);
    if (still) return;
    run.set(withRepeat(withTiming(1, { duration: 2600, easing: Easing.linear }), -1));
    return () => run.set(0);
  }, [still, run]);

  const bundle = (first: number, last: number, old: number[], next: number[], part: number) => {
    "worklet";
    let d = "";
    for (let i = first; i < last; i++) {
      const a = old[i] ?? 0;
      const end = a + ((next[i] ?? a) - a) * part;
      const x = sunX + (i - (all - 1) / 2) * gap;
      // Each line starts at another depth behind the sun, so the pulses don't march in step.
      const y = sunY + sun * (0.5 - ((i * 7) % all) / all);
      // Lines further right turn a little lower: the bundle stays open in the bend.
      const bend = sunY + sun + (top - sunY - sun) * 0.42 + i * 3;
      d += `M${x.toFixed(1)} ${y.toFixed(1)}V${(sunY + sun * 0.6).toFixed(1)}C${x.toFixed(1)} ${bend.toFixed(1)} ${end.toFixed(1)} ${(bend - 20).toFixed(1)} ${end.toFixed(1)} ${(top + 22).toFixed(1)}`;
    }
    return d || "M0 0";
  };
  // The shared values are read here, not inside bundle: only then does a change redraw the lines.
  const toHouse = useDerivedValue(() => bundle(0, house, from.get(), to.get(), turn.get()));
  const toBattery = useDerivedValue(() =>
    bundle(house, split.get(), from.get(), to.get(), turn.get()),
  );
  const toGrid = useDerivedValue(() => bundle(split.get(), all, from.get(), to.get(), turn.get()));

  return (
    <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
      <Svg width={width} height={height}>
        <Bundle d={toHouse} run={run} color={colors.onEvening} />
        <Bundle d={toBattery} run={run} color={colors.mint} />
        <Bundle d={toGrid} run={run} color={colors.sun} />
        <Circle cx={sunX} cy={sunY} r={sun} fill={colors.sun} />
        <Ends top={top} column={column} />
      </Svg>
    </View>
  );
}

type BundleProps = { d: SharedValue<string>; run: SharedValue<number>; color: string };

function Bundle({ d, run, color }: BundleProps) {
  const line = useAnimatedProps(() => ({ d: d.get() }));
  const pulse = useAnimatedProps(() => ({ d: d.get(), strokeDashoffset: -run.get() * STEP }));
  return (
    <>
      <MovingPath animatedProps={line} stroke={color} strokeWidth={2} opacity={0.5} fill="none" />
      <MovingPath
        animatedProps={pulse}
        stroke={color}
        strokeWidth={3}
        strokeDasharray={[PULSE.on, PULSE.off]}
        fill="none"
      />
    </>
  );
}

/** A house, a battery as full as it is, and a pole. */
function Ends({ top, column }: { top: number; column: number }) {
  const { wide, high } = END;
  const battery = EDGE + column;
  const pole = EDGE + column * 2;
  const full = ((high - 8) * NOW.batteryFull) / 100;
  return (
    <>
      <Path
        d={`M${EDGE} ${top + 22}L${EDGE + wide / 2} ${top}L${EDGE + wide} ${top + 22}V${top + high}H${EDGE}Z`}
        fill={colors.onEvening}
      />
      <Rect x={battery} y={top} width={wide} height={high} rx={6} fill={colors.evening} />
      <Rect
        x={battery + 1.5}
        y={top + 1.5}
        width={wide - 3}
        height={high - 3}
        rx={5}
        stroke={colors.mint}
        strokeWidth={3}
        fill="none"
      />
      <Rect
        x={battery + 6}
        y={top + high - 6 - full}
        width={wide - 12}
        height={full}
        rx={1}
        fill={colors.mint}
      />
      <Rect x={pole} y={top + 1} width={wide} height={high} fill={colors.evening} />
      <Path
        d={`M${pole} ${top + 2.5}h${wide}M${pole + 10} ${top + 16}h${wide - 20}M${pole + wide / 2} ${top}V${top + high}`}
        stroke={colors.sun}
        strokeWidth={5}
      />
    </>
  );
}
