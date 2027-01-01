import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, Path, Rect, Text as SvgText } from "react-native-svg";
import { HOME, MAP, WATER } from "./data";
import { LEAD, LONG, SHARES, XS, YS } from "./lead";
import { colors, fonts } from "./theme";

const Line = Animated.createAnimatedComponent(Path);
const DOG = 54;

type Props = {
  width: number;
  /** Empty map above the drawing, under the status bar. */
  above: number;
  /** How far along the way, from 0 to 1. */
  at: number;
  /** Changes when the walk should play from the door once more. */
  run: number;
};

/** The lead is the way: it runs out of the door, through the park and home again. */
export function WalkMap({ width, above, at, run }: Props) {
  const still = useReducedMotion();
  const scale = width / MAP.width;
  const gone = useSharedValue(still ? at : 0);

  useEffect(() => {
    if (run < 0) return;
    gone.set(0);
  }, [run, gone]);
  useEffect(() => {
    if (still) {
      gone.set(at);
      return;
    }
    // The further the way, the longer it takes, but never a wait.
    const time = 500 + Math.abs(at - gone.get()) * 1300;
    const walk = withTiming(at, { duration: time, easing: Easing.inOut(Easing.cubic) });
    gone.set(run >= 0 && gone.get() === 0 ? withDelay(250, walk) : walk);
  }, [at, run, still, gone]);

  const line = useAnimatedProps(() => ({ strokeDashoffset: LONG * (1 - gone.get()) }));
  const dog = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(gone.get(), SHARES, XS) * scale - DOG / 2 },
      { translateY: interpolate(gone.get(), SHARES, YS) * scale - DOG / 2 },
    ],
  }));

  return (
    <View aria-hidden style={{ width, paddingTop: above, backgroundColor: colors.block }}>
      <Svg
        width={width}
        height={MAP.height * scale + above}
        viewBox={`0 ${-above / scale} ${MAP.width} ${MAP.height + above / scale}`}
        style={styles.map}
      >
        <Path d="M52 -120V330M-5 262H365M206 262V330" stroke={colors.white} strokeWidth={34} />
        <Rect x={84} y={-120} width={300} height={350} rx={18} fill={colors.grass} />
        <Ellipse cx={194} cy={130} rx={64} ry={38} fill={colors.sky} />
        <SvgText
          x={194}
          y={135.5}
          fontFamily={fonts.body}
          fontSize={16}
          textAnchor="middle"
          fill={colors.chestnut}
        >
          {WATER}
        </SvgText>
        <Circle cx={334} cy={188} r={24} fill={colors.tree} />
        <Circle cx={112} cy={190} r={15} fill={colors.tree} />
        <Circle cx={112} cy={22} r={19} fill={colors.tree} />
        <Circle cx={146} cy={10} r={13} fill={colors.tree} />
        <Path d={LEAD} fill="none" stroke={colors.white} strokeWidth={3} />
        <Line
          animatedProps={line}
          d={LEAD}
          fill="none"
          stroke={colors.lead}
          strokeWidth={7}
          strokeLinejoin="round"
          strokeDasharray={[LONG, LONG]}
        />
        <Path d={`M${HOME.x - 24} ${HOME.y + 46}v-24l24 -19l24 19v24z`} fill={colors.chestnut} />
        <Rect x={HOME.x - 6} y={HOME.y + 29} width={12} height={17} fill={colors.white} />
      </Svg>
      <View style={{ height: MAP.height * scale }}>
        <Animated.View style={[styles.dog, dog]}>
          <Image source={require("./pictures/collie.webp")} alt="" style={styles.face} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { position: "absolute", top: 0, left: 0 },
  dog: {
    position: "absolute",
    width: DOG,
    height: DOG,
    overflow: "hidden",
    backgroundColor: colors.sky,
    borderWidth: 4,
    borderColor: colors.white,
    borderRadius: DOG / 2,
  },
  // The head fills the little window; the rest of the picture hangs out of it.
  face: { position: "absolute", left: 1, top: 4, width: 74, height: 56 },
});
