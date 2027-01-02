import { type ReactNode, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { Lorry } from "./data";
import { colors } from "./theme";

/** All lengths in metres; the drawing is made at BASE points a metre and scaled from there. */
export const BASE = 110;
export const CAB = 1.34;
export const AXLE = 0.44;
const WALL = 0.07;

/** Where the lorry stands now; every part of the picture reads these. */
export type Frame = {
  /** Points a metre. */
  scale: SharedValue<number>;
  long: SharedValue<number>;
  high: SharedValue<number>;
  /** From the left of the screen to the wall behind the cab. */
  wall: SharedValue<number>;
};

export const timing = { duration: 480, easing: Easing.inOut(Easing.cubic) };

/** Fits the lorry to the stage and moves it there when another one is picked. */
export function useFrame(lorry: Lorry, wide: number, tall: number): Frame {
  const still = useReducedMotion();
  const size = Math.min(
    (wide - 28) / (lorry.long + WALL + CAB),
    tall / (lorry.high + WALL + AXLE),
    BASE,
  );
  const back = (wide + (lorry.long + WALL - CAB) * size) / 2;
  const scale = useSharedValue(size);
  const long = useSharedValue(lorry.long);
  const high = useSharedValue(lorry.high);
  const wall = useSharedValue(back);
  useEffect(() => {
    const to = (value: number) => (still ? value : withTiming(value, timing));
    scale.set(to(size));
    long.set(to(lorry.long));
    high.set(to(lorry.high));
    wall.set(to(back));
  }, [still, size, back, lorry, scale, long, high, wall]);
  return { scale, long, high, wall };
}

/** A lorry from the side with its wall taken off. What is inside comes as children. */
export function Truck({ frame, children }: { frame: Frame; children: ReactNode }) {
  const { scale, long, high, wall } = frame;
  const shell = useAnimatedStyle(() => {
    const edge = WALL * scale.get();
    return {
      left: wall.get() - long.get() * scale.get(),
      bottom: AXLE * scale.get() - edge,
      width: long.get() * scale.get() + edge,
      height: high.get() * scale.get() + edge * 2,
      borderTopWidth: edge,
      borderRightWidth: edge,
      borderBottomWidth: edge,
    };
  });
  const cab = useAnimatedStyle(() => ({
    left: wall.get() + WALL * scale.get(),
    transform: [{ scale: scale.get() / BASE }],
  }));
  const backWheel = useAnimatedStyle(() => ({
    left: wall.get() - (long.get() - 0.3) * scale.get(),
    transform: [{ scale: scale.get() / BASE }],
  }));
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.shell, shell]} />
      {children}
      <Animated.View style={[styles.part, cab]}>
        <Svg width={1.27 * BASE} height={1.66 * BASE} viewBox="0 0 127 166">
          <Path d="M0 120H122V140H0Z" fill={colors.ink} />
          <Path
            d="M3 12Q3 4 11 4H64Q73 4 78 12L101 62L117 69Q123 72 123 80V129H3Z"
            fill={colors.yellow}
          />
          <Path d="M27 18H62Q67 18 69 22L87 62H27Z" fill={colors.glass} />
          <Path d="M19 12V129" stroke={colors.ink} strokeWidth={1.6} />
          <Path d="M28 76H42" stroke={colors.ink} strokeWidth={4} strokeLinecap="round" />
          <Rect x={113} y={88} width={10} height={14} rx={2} fill={colors.white} />
          <Rect x={104} y={122} width={23} height={14} rx={3} fill={colors.ink} />
          <Wheel x={66} y={138} />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.part, backWheel]}>
        <Svg width={0.58 * BASE} height={0.58 * BASE} viewBox="0 0 58 58">
          <Wheel x={29} y={30} />
        </Svg>
      </Animated.View>
    </View>
  );
}

function Wheel({ x, y }: { x: number; y: number }) {
  return (
    <>
      <Circle cx={x} cy={y} r={28} fill={colors.ink} />
      <Circle cx={x} cy={y} r={13} fill={colors.white} />
      <Circle cx={x} cy={y} r={4} fill={colors.ink} />
    </>
  );
}

const styles = StyleSheet.create({
  shell: {
    position: "absolute",
    borderColor: colors.yellow,
    backgroundColor: colors.ink,
    borderTopRightRadius: 6,
  },
  part: { position: "absolute", bottom: 0, transformOrigin: "bottom left" },
});
