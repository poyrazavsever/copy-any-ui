import { StyleSheet, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedProps,
} from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
import { CONE, JUG, type Pour } from "./data";
import { colors } from "./theme";

const Moving = Animated.createAnimatedComponent(Path);
/** The glass: 300 wide, 420 high with the stream. The cone narrows from TOP to TIP, the jug stands below it. */
const TOP = 24;
const TIP = 204;
const WIDE = 132;
const NARROW = 20;
const JUG_TOP = 236;
const JUG_END = 368;

const half = (y: number) => {
  "worklet";
  return WIDE + ((NARROW - WIDE) * (y - TOP)) / (TIP - TOP);
};
/** Everything in the cone from height y down to the tip. */
const inCone = (y: number, pad: number) => {
  "worklet";
  const wide = half(y) - pad;
  const end = NARROW - pad / 2;
  return `M${150 - wide} ${y}H${150 + wide}L${150 + end} ${TIP - 3}H${150 - end}Z`;
};

type Props = { at: SharedValue<number>; pours: Pour[]; over: number; size: number };

/** A glass cone from the side. Everything in it follows one clock, so it can stop and jump. */
export function Cone({ at, pours, over, size }: Props) {
  const times = [...pours.flatMap((one) => [one.start, one.end]), over];

  const surface = (now: number) => {
    "worklet";
    return TIP - 12 - interpolate(now, times, CONE, Extrapolation.CLAMP) * 160;
  };
  const wet = useAnimatedProps(() => ({ d: inCone(surface(at.get()), 8) }));
  const coffee = useAnimatedProps(() => {
    const y = JUG_END - interpolate(at.get(), times, JUG, Extrapolation.CLAMP) * 104;
    return {
      d: `M82 ${y}H218V${JUG_END - 18}Q218 ${JUG_END} 200 ${JUG_END}H100Q82 ${JUG_END} 82 ${JUG_END - 18}Z`,
      opacity: y > JUG_END - 2 ? 0 : 1,
    };
  });
  const stream = useAnimatedProps(() => {
    const now = at.get();
    const on = pours.some((one) => now > one.start && now < one.end);
    // Slow circles from the side are a slow swing.
    const x = 150 + Math.sin(now * 1.9) * 46;
    return { d: `M${x} -36V${surface(now) + 2}`, opacity: on ? 1 : 0 };
  });
  const drip = useAnimatedProps(() => {
    const now = at.get();
    const level = interpolate(now, times, JUG, Extrapolation.CLAMP);
    return {
      d: `M150 ${TIP + 8}V${JUG_END - level * 104}`,
      opacity: now > 12 && now < over ? 1 : 0,
    };
  });

  return (
    <View aria-hidden style={{ width: size * (300 / 420), height: size }}>
      <Svg viewBox="0 -40 300 420" style={StyleSheet.absoluteFill}>
        <Path d={inCone(TOP + 4, 4)} fill={colors.mist} />
        <Moving
          animatedProps={stream}
          stroke={colors.glass}
          strokeWidth={9}
          strokeLinecap="round"
        />
        <Moving animatedProps={wet} fill={colors.copper} />
        <Path d={inCone(TIP - 46, 8)} fill={colors.grounds} />
        <Path
          d={`M${150 - WIDE} ${TOP}L${150 - NARROW} ${TIP}H${150 + NARROW}L${150 + WIDE} ${TOP}`}
          fill="none"
          stroke={colors.petrol}
          strokeWidth={6}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <Moving animatedProps={drip} stroke={colors.copper} strokeWidth={4} />
        <Moving animatedProps={coffee} fill={colors.copper} />
        <Path
          d={`M78 ${JUG_TOP}V${JUG_END - 16}Q78 ${JUG_END + 4} 98 ${JUG_END + 4}H202Q222 ${JUG_END + 4} 222 ${JUG_END - 16}V${JUG_TOP}M222 258H240Q258 258 258 276V312Q258 330 240 330H222`}
          fill="none"
          stroke={colors.petrol}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <Rect x={66} y={TIP + 4} width={168} height={12} rx={6} fill={colors.petrol} />
      </Svg>
    </View>
  );
}
