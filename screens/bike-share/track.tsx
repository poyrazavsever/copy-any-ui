import { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "./theme";

const Line = Animated.createAnimatedComponent(Path);
/** A little longer than the way itself, so the end is always reached. */
const LONG = 520;

/** The ride as one line. It is drawn once, from where you started to where you are. */
export function Track({ width, height }: { width: number; height: number }) {
  const still = useReducedMotion();
  const drawn = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    drawn.set(
      still
        ? 1
        : withDelay(150, withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.cubic) })),
    );
  }, [still, drawn]);
  const line = useAnimatedProps(() => ({ strokeDashoffset: LONG * (1 - drawn.get()) }));

  return (
    <Svg aria-hidden width={width} height={height} viewBox="0 0 350 200">
      <Line
        d="M24 176H92Q116 176 116 152V120Q116 96 140 96H206Q230 96 230 72V48Q230 24 254 24H322"
        stroke={colors.night}
        strokeWidth={16}
        strokeLinecap="round"
        strokeDasharray={[LONG, LONG]}
        animatedProps={line}
        fill="none"
      />
      <Circle cx={24} cy={176} r={16} fill={colors.night} />
      <Circle cx={24} cy={176} r={7} fill={colors.pink} />
      <Circle cx={326} cy={24} r={20} fill={colors.white} />
      <Circle cx={326} cy={24} r={9} fill={colors.night} />
    </Svg>
  );
}
