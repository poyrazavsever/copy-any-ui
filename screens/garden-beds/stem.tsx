import { useEffect, useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { Produce, ratioOf } from "./produce";
import { colors } from "./theme";
import type { VegId } from "./vegetables";

const MovingPath = Animated.createAnimatedComponent(Path);
const PARTS = 60;
/** Where the stem meets the picture, as part of its width and height; the middle if not named. */
const JOINS: Partial<Record<VegId, [number, number]>> = {
  carrot: [0.06, 0.2],
  courgette: [0.05, 0.77],
  pea: [0.06, 0.03],
};

type Props = { id: VegId; age: number; weeks: number; width: number; height: number };

/** The row as one stem from the seed to the harvest: a leaf for every week, green up to today. */
export function Stem({ id, age, weeks, width, height }: Props) {
  const still = useReducedMotion();
  const share = Math.min(1, age / weeks);
  const grown = useSharedValue(still ? share : share * 0.45);

  useEffect(() => {
    grown.set(
      still ? share : withTiming(share, { duration: 1300, easing: Easing.out(Easing.cubic) }),
    );
  }, [share, still, grown]);

  // Slow at first, then up: the seed lies low at the left, the harvest hangs at the top right.
  const tall = Math.min(height * 0.62, (width * 0.46) / ratioOf(id), width * 0.46);
  const wide = tall * ratioOf(id);
  const [across, down] = JOINS[id] ?? [0.5, 0.55];
  const end = { x: width - 24 - wide * (1 - across), y: 8 + tall * down };
  const points = useMemo(
    () =>
      Array.from({ length: PARTS + 1 }, (_, i) => {
        const t = i / PARTS;
        return {
          x: 30 + (end.x - 30) * t,
          y: height - 16 + (end.y - height + 16) * (t * t * (1.9 - 0.9 * t)),
        };
      }),
    [end.x, end.y, height],
  );

  const line = (to: number) => {
    "worklet";
    const last = to * PARTS;
    let d = `M${points[0]?.x} ${points[0]?.y}`;
    for (let i = 1; i <= Math.ceil(last); i++) {
      const [a, b] = [points[i - 1], points[i]];
      if (!a || !b) break;
      const part = Math.min(1, last - i + 1);
      d += `L${a.x + (b.x - a.x) * part} ${a.y + (b.y - a.y) * part}`;
    }
    return d;
  };
  /** Leaves of all weeks that have passed, left and right in turn, bigger and bigger. */
  const leaves = (to: number) => {
    "worklet";
    let d = "";
    for (let week = 1; week < weeks; week++) {
      const at = week / weeks;
      const open = Math.min(1, Math.max(0, (to - at) * weeks + 0.15));
      const [p, q] = [points[Math.round(at * PARTS)], points[Math.round(at * PARTS) + 1]];
      if (open <= 0 || !p || !q) continue;
      const side = week % 2 ? 1 : -1;
      const angle = Math.atan2(q.y - p.y, q.x - p.x) - side * 0.95;
      const size = (13 + at * 24) * open;
      const [c, s] = [Math.cos(angle) * size, Math.sin(angle) * size];
      const [x, y] = [p.x + c, p.y + s];
      d += `M${p.x} ${p.y}Q${p.x + c * 0.4 - s * 0.5} ${p.y + s * 0.4 + c * 0.5} ${x} ${y}Q${p.x + c * 0.6 + s * 0.5} ${p.y + s * 0.6 - c * 0.5} ${p.x} ${p.y}Z`;
    }
    return d || "M0 0";
  };
  const stem = useAnimatedProps(() => ({ d: line(grown.get()) }));
  const green = useAnimatedProps(() => ({ d: leaves(grown.get()) }));

  return (
    <View aria-hidden style={{ width, height }}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Path
          d={line(1)}
          stroke={colors.coolDeep}
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
        />
        <MovingPath
          animatedProps={stem}
          stroke={colors.leaf}
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <MovingPath animatedProps={green} fill={colors.leaf} />
        <Circle cx={30} cy={height - 16} r={9} fill={colors.beet} />
      </Svg>
      <View style={{ position: "absolute", right: 24, top: 8 }}>
        <Produce id={id} width={wide} />
      </View>
    </View>
  );
}
