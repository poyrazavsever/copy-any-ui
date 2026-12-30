import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import type { Lamp } from "./data";
import { colors } from "./theme";

/** The two lamps, each lit and unlit, cut out on nothing. `shape` is height over width. */
const PICTURES = {
  table: {
    on: require("./pictures/table-on.webp"),
    off: require("./pictures/table-off.webp"),
    shape: 1035 / 720,
  },
  pendant: {
    on: require("./pictures/pendant-on.webp"),
    off: require("./pictures/pendant-off.webp"),
    shape: 528 / 720,
  },
};

/** A brightness that eases to its new value, for lamps that are switched rather than dragged. */
export function useLight(level: number) {
  const still = useReducedMotion();
  return useDerivedValue(() => (still ? level : withTiming(level, { duration: 380 })));
}

type Props = {
  kind: Lamp["kind"];
  width: number;
  height: number;
  /** 0 to 100. */
  light: SharedValue<number>;
};

/** A stretch of wall with one lamp. The brighter it burns, the further its light reaches. */
export function Wall({ kind, width, height, light }: Props) {
  const picture = PICTURES[kind];
  const hangs = kind === "pendant";
  const lampWidth = hangs
    ? Math.min(width * 0.6, height * 0.62)
    : Math.min(width * 0.62, (height * 0.7) / picture.shape);
  const lampHeight = lampWidth * picture.shape;
  const top = hangs ? height * 0.52 - lampHeight * 0.5 : height - lampHeight;
  const source = top + lampHeight * (hangs ? 0.92 : 0.34);
  const reach = Math.max(width, height) * 1.5;

  const pool = useAnimatedStyle(() => ({
    opacity: Math.min(1, light.get() / 45),
    transform: [{ scale: 0.34 + light.get() * 0.0088 }],
  }));
  const wash = useAnimatedStyle(() => ({ opacity: light.get() * 0.0016 }));
  const lit = useAnimatedStyle(() => ({
    opacity: light.get() > 0 ? 0.3 + light.get() * 0.007 : 0,
  }));

  return (
    <View aria-hidden style={[styles.wall, { width, height }]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.wash, wash]} />
      <Animated.View
        style={[
          styles.pool,
          { width: reach, height: reach, left: (width - reach) / 2, top: source - reach / 2 },
          pool,
        ]}
      >
        <Svg width={reach} height={reach} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="lamp-pool" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={colors.light} stopOpacity={0.8} />
              <Stop offset="0.25" stopColor={colors.light} stopOpacity={0.52} />
              <Stop offset="0.55" stopColor={colors.light} stopOpacity={0.2} />
              <Stop offset="0.8" stopColor={colors.light} stopOpacity={0.05} />
              <Stop offset="1" stopColor={colors.light} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={50} cy={50} r={50} fill="url(#lamp-pool)" />
        </Svg>
      </Animated.View>
      {hangs && <View style={[styles.cord, { left: width / 2 - 1.5, height: top + 4 }]} />}
      <View style={{ position: "absolute", left: (width - lampWidth) / 2, top }}>
        <Image
          source={picture.off}
          alt=""
          contentFit="fill"
          style={{ width: lampWidth, height: lampHeight }}
        />
        <Animated.View style={[StyleSheet.absoluteFill, lit]}>
          <Image source={picture.on} alt="" contentFit="fill" style={StyleSheet.absoluteFill} />
        </Animated.View>
      </View>
    </View>
  );
}

/** The edge of the table below a lamp, which catches the light. */
export function TableEdge({ light }: { light: SharedValue<number> }) {
  const lit = useAnimatedStyle(() => ({ opacity: light.get() / 100 }));
  return (
    <View style={styles.edge}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.edge }, lit]} />
    </View>
  );
}

const styles = StyleSheet.create({
  // The picture must not catch the finger that dims.
  wall: { pointerEvents: "none", overflow: "hidden", backgroundColor: colors.wall },
  wash: { backgroundColor: colors.light },
  pool: { position: "absolute" },
  cord: { position: "absolute", top: 0, width: 3, backgroundColor: colors.cord },
  edge: { height: 3, backgroundColor: colors.tableLine },
});
