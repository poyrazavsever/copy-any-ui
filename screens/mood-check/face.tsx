import { useEffect } from "react";
import Animated, {
  cancelAnimation,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { at, eyesPath, headPath, mouthPath } from "./shapes";
import { ink, MOODS } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const LINE = {
  fill: ink,
  stroke: ink,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;
const EYE_LINE = 6;
const MOUTH_LINE = 9;

/** The big face. It follows `mood` (0 to 4) through every in-between, and blinks now and then. */
export function Face({ mood, size }: { mood: SharedValue<number>; size: number }) {
  const still = useReducedMotion();
  const shut = useSharedValue(0);

  useEffect(() => {
    if (still) return;
    const blink = withSequence(
      withDelay(3400, withTiming(1, { duration: 80 })),
      withTiming(0, { duration: 130 }),
    );
    shut.set(withRepeat(blink, -1));
    return () => cancelAnimation(shut);
  }, [still, shut]);

  const head = useDerivedValue(() => headPath(mood.get()));
  const eyes = useAnimatedProps(() => ({ d: eyesPath(mood.get(), shut.get()) }));
  const mouth = useAnimatedProps(() => ({ d: mouthPath(mood.get()) }));
  const lean = useAnimatedStyle(() => ({
    transform: [{ rotate: `${at("tilt", mood.get())}deg` }],
  }));

  return (
    <Animated.View aria-hidden style={[{ width: size, height: size }, lean]}>
      <Svg width={size} height={size} viewBox="-92 -92 184 184">
        {MOODS.map((one, index) => (
          <Head key={one.word} mood={mood} path={head} index={index} fill={one.head} />
        ))}
        <AnimatedPath animatedProps={eyes} {...LINE} strokeWidth={EYE_LINE} />
        <AnimatedPath animatedProps={mouth} {...LINE} strokeWidth={MOUTH_LINE} />
      </Svg>
    </Animated.View>
  );
}

type HeadProps = {
  mood: SharedValue<number>;
  path: SharedValue<string>;
  index: number;
  fill: string;
};

/** One colour of the head. Each lies over the one before and fades in, which mixes the two. */
function Head({ mood, path, index, fill }: HeadProps) {
  const shape = useAnimatedProps(() => ({
    d: path.get(),
    fillOpacity: index === 0 ? 1 : Math.min(1, Math.max(0, mood.get() - index + 1)),
  }));
  return <AnimatedPath fill={fill} animatedProps={shape} />;
}

/** The same face, small and at rest. */
export function SmallFace({ mood, size }: { mood: number; size: number }) {
  return (
    <Svg aria-hidden width={size} height={size} viewBox="-92 -92 184 184">
      <Path d={headPath(mood)} fill={MOODS[mood]?.head} />
      <Path d={eyesPath(mood, 0)} {...LINE} strokeWidth={EYE_LINE + 2} />
      <Path d={mouthPath(mood)} {...LINE} strokeWidth={MOUTH_LINE + 2} />
    </Svg>
  );
}
