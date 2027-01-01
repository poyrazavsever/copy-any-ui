import { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Line, Path } from "react-native-svg";
import { colors } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const KNEE = { x: 150, y: 46 };
const SHIN = 168;
const SWEEP = 128;

const point = (bend: number, far: number) => {
  "worklet";
  const turn = (bend * Math.PI) / 180;
  return `${KNEE.x + Math.cos(turn) * far} ${KNEE.y + Math.sin(turn) * far}`;
};

/** A knee seen from the side: how far the shin comes away from straight is the bend. */
export function Angle({ bend, goal, wide }: { bend: number; goal: number; wide: number }) {
  const still = useReducedMotion();
  const at = useSharedValue(still ? bend : 8);
  useEffect(() => {
    at.set(still ? bend : withTiming(bend, { duration: 1100, easing: Easing.inOut(Easing.cubic) }));
  }, [bend, still, at]);

  const open = useAnimatedProps(() => ({
    d: `M${KNEE.x} ${KNEE.y}L${point(0, SWEEP)}A${SWEEP} ${SWEEP} 0 0 1 ${point(at.get(), SWEEP)}Z`,
  }));
  const shin = useAnimatedProps(() => ({ d: `M${KNEE.x} ${KNEE.y}L${point(at.get(), SHIN)}` }));
  const [goalX = 0, goalY = 0] = point(goal, SHIN + 22)
    .split(" ")
    .map(Number);

  return (
    <Svg aria-hidden width={wide} height={(wide * 246) / 360} viewBox="0 0 360 246">
      <Line
        x1={KNEE.x}
        y1={KNEE.y}
        x2={352}
        y2={KNEE.y}
        stroke={colors.lilacDeep}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Line
        x1={KNEE.x}
        y1={KNEE.y}
        x2={goalX}
        y2={goalY}
        stroke={colors.blue}
        strokeWidth={3}
        strokeDasharray="2 10"
        strokeLinecap="round"
      />
      <AnimatedPath fill={colors.coral} animatedProps={open} />
      <Path
        d={`M-30 ${KNEE.y}H${KNEE.x}`}
        stroke={colors.blue}
        strokeWidth={50}
        strokeLinecap="round"
      />
      <AnimatedPath
        stroke={colors.blue}
        strokeWidth={38}
        strokeLinecap="round"
        fill="none"
        animatedProps={shin}
      />
      <Circle cx={KNEE.x} cy={KNEE.y} r={11} fill={colors.white} />
    </Svg>
  );
}
