import { useEffect, useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import type { Route } from "./routes";
import { circle, dotOf, heightOf, inView } from "./sky";
import { STARS, type Star, type StarId } from "./stars";
import { fonts, tight, useLook } from "./theme";

const MovingPath = Animated.createAnimatedComponent(Path);
const [SIDE, EDGE] = [68, 42];

type Props = { route: Route; step: number; minute: number; width: number; height: number };

/** The piece of sky you look at, upright, with the way drawn into it step by step. */
export function Chart({ route, step, minute, width, height }: Props) {
  const still = useReducedMotion();
  const look = useLook();
  const far = useSharedValue(step);

  useEffect(() => {
    const ease = { duration: step === 2 ? 1100 : 450, easing: Easing.inOut(Easing.cubic) };
    far.set(still ? step : withTiming(step, ease));
  }, [step, still, far]);

  const { place, stars, figure } = useMemo(() => {
    const ids = [...new Set([...route.lines.flat(), route.goal])];
    const spots = ids.map((id) => heightOf(STARS[id], minute));
    // Look at the middle of it all; directions go round, so they are added up as arrows.
    const [n, e] = spots.reduce(
      ([n, e], { way }) => [
        n + Math.cos((way * Math.PI) / 180),
        e + Math.sin((way * Math.PI) / 180),
      ],
      [0, 0],
    );
    const eye = {
      up: spots.reduce((sum, { up }) => sum + up, 0) / spots.length,
      way: (Math.atan2(e, n) * 180) / Math.PI,
    };
    const points = ids.map((id) => inView(STARS[id], minute, eye));
    const xs = points.map(({ x }) => x);
    const ys = points.map(({ y }) => y);
    const [left, right, top, bottom] = [
      Math.min(...xs),
      Math.max(...xs),
      Math.min(...ys),
      Math.max(...ys),
    ];
    const scale = Math.min(
      (width - SIDE * 2) / (right - left),
      (height - EDGE * 2) / (bottom - top),
    );
    const place = (star: Star) => {
      const { x, y } = inView(star, minute, eye);
      return {
        x: width / 2 + (x - (left + right) / 2) * scale,
        y: height / 2 + (y - (top + bottom) / 2) * scale,
      };
    };
    const at = (id: StarId) => {
      const { x, y } = place(STARS[id]);
      return `${x.toFixed(1)} ${y.toFixed(1)}`;
    };
    return {
      place,
      stars: Object.values(STARS)
        .filter((star) => heightOf(star, minute).up > 0)
        .map((star) => circle(place(star).x, place(star).y, dotOf(star[2]) * 1.5))
        .join(""),
      figure: route.lines.map((line) => `M${line.map(at).join("L")}`).join(""),
    };
  }, [route, minute, width, height]);

  const [a, b, goal] = [
    place(STARS[route.from1]),
    place(STARS[route.from2]),
    place(STARS[route.goal]),
  ];
  const way = useAnimatedProps(() => {
    const first = Math.min(1, Math.max(0, far.get()));
    const then = Math.min(1, Math.max(0, far.get() - 1));
    const x = then > 0 ? b.x + (goal.x - b.x) * then : a.x + (b.x - a.x) * first;
    const y = then > 0 ? b.y + (goal.y - b.y) * then : a.y + (b.y - a.y) * first;
    return { d: `M${a.x} ${a.y}${then > 0 ? `L${b.x} ${b.y}` : ""}L${x} ${y}` };
  });
  const ring = useAnimatedProps(() => {
    const on = Math.max(0, far.get() - 1.7) / 0.3;
    return { d: circle(goal.x, goal.y, 0.1 + 15 * on), strokeOpacity: on };
  });

  return (
    <View aria-hidden style={{ width, height, overflow: "hidden", backgroundColor: look.disc }}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Path
          d={figure}
          stroke={step === 0 ? look.ice : look.line}
          strokeWidth={step === 0 ? 2 : 1.5}
          strokeLinejoin="round"
          fill="none"
        />
        <MovingPath
          animatedProps={way}
          stroke={look.red}
          strokeWidth={3.5}
          strokeLinecap="round"
          fill="none"
        />
        {/* One mark for every step of the same length. */}
        {step === 2 &&
          Array.from({ length: route.times - 1 }, (_, i) => (i + 1) / route.times).map((part) => (
            <Circle
              key={part}
              cx={b.x + (goal.x - b.x) * part}
              cy={b.y + (goal.y - b.y) * part}
              r={4.5}
              fill={look.disc}
              stroke={look.red}
              strokeWidth={2}
            />
          ))}
        <MovingPath animatedProps={ring} stroke={look.red} strokeWidth={2.5} fill="none" />
        <Path d={stars} fill={look.ice} />
      </Svg>
      {step > 0 &&
        Object.entries(route.names).map(([id, name]) => (
          <Label
            key={id}
            name={name}
            {...place(STARS[id as StarId])}
            width={width}
            above={id === "dubhe"}
          />
        ))}
      {step === 2 && <Label name={route.goalName} {...goal} width={width} strong />}
    </View>
  );
}

type LabelProps = {
  name: string;
  x: number;
  y: number;
  width: number;
  strong?: boolean;
  above?: boolean;
};

/** Beside its star, above it, or for the star you were looking for, below the ring. */
function Label({ name, x, y, width, strong = false, above = false }: LabelProps) {
  const look = useLook();
  const beside = above ? { top: y - 32, left: x + 4 } : { top: y - 11, left: x + 14 };
  const below = { top: y + 20, left: Math.min(width - 104, Math.max(4, x - 62)) };
  return (
    <Text
      maxFontSizeMultiplier={1}
      style={[
        styles.label,
        strong ? [styles.goal, below, { color: look.red }] : [beside, { color: look.ice }],
      ]}
    >
      {name}
    </Text>
  );
}

const styles = StyleSheet.create({
  label: { ...tight, position: "absolute", fontFamily: fonts.strong, fontSize: 17, lineHeight: 22 },
  goal: { width: 100, textAlign: "center" },
});
