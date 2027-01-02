import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { FERRY, NOW } from "./data";
import { colors, fonts, tight } from "./theme";

const Wake = Animated.createAnimatedComponent(Path);
const DONE = (NOW - FERRY.left) / FERRY.takes;

const mix = (a: number, b: number, t: number) => {
  "worklet";
  return a + (b - a) * t;
};

/** Cuts a curve at `t`: the path sailed so far, and where the ferry is and looks. */
function cut(route: number[], t: number) {
  "worklet";
  const [ax, ay, bx, by, cx, cy, dx, dy] = route;
  const px = mix(ax, bx, t);
  const py = mix(ay, by, t);
  const qx = mix(bx, cx, t);
  const qy = mix(by, cy, t);
  const ux = mix(px, qx, t);
  const uy = mix(py, qy, t);
  const vx = mix(qx, mix(cx, dx, t), t);
  const vy = mix(qy, mix(cy, dy, t), t);
  const x = mix(ux, vx, t);
  const y = mix(uy, vy, t);
  return {
    d: `M${ax} ${ay}C${px} ${py} ${ux} ${uy} ${x} ${y}`,
    x,
    y,
    turn: Math.atan2(vy - uy, vx - ux),
  };
}

/** The water between the two harbours. The white land at the bottom runs on into the page. */
export function Strait({ width, height, top }: { width: number; height: number; top: number }) {
  const still = useReducedMotion();
  const sailed = useSharedValue(still ? DONE : 0.04);
  // The coast is drawn below the headline, whatever its height.
  const x = (part: number) => part * width;
  const y = (part: number) => top + part * (height - top);
  const size = Math.min(width * 0.2, (height - top) * 0.36);

  const island = `M${width + 40} ${y(-0.02)}C${x(0.9)} ${y(-0.04)} ${x(0.84)} ${y(0.07)} ${x(0.78)} ${y(0.12)}C${x(0.68)} ${y(0.19)} ${x(0.7)} ${y(0.33)} ${x(0.79)} ${y(0.37)}C${x(0.88)} ${y(0.41)} ${x(0.9)} ${y(0.52)} ${width + 40} ${y(0.53)}Z`;
  const home = `M-40 ${y(0.6)}C${x(0.06)} ${y(0.57)} ${x(0.17)} ${y(0.61)} ${x(0.25)} ${y(0.68)}C${x(0.35)} ${y(0.77)} ${x(0.42)} ${y(0.91)} ${x(0.58)} ${y(0.91)}C${x(0.74)} ${y(0.91)} ${x(0.82)} ${y(0.84)} ${width + 40} ${y(0.88)}V${height + 60}H-40Z`;
  const route = [
    [0.7, 0.26],
    [0.5, 0.3],
    [0.62, 0.66],
    [0.27, 0.66],
  ].flatMap(([a, b]) => [x(a), y(b)]);
  const [ax, ay, bx, by, cx, cy, dx, dy] = route;

  useEffect(() => {
    sailed.set(
      still
        ? DONE
        : withDelay(250, withTiming(DONE, { duration: 2200, easing: Easing.inOut(Easing.cubic) })),
    );
  }, [still, sailed]);

  const wake = useAnimatedProps(() => ({ d: cut(route, sailed.get()).d }));
  const place = useAnimatedStyle(() => {
    const now = cut(route, sailed.get());
    return {
      transform: [
        { translateX: now.x - size / 2 },
        { translateY: now.y - size / 2 },
        { rotate: `${now.turn}rad` },
      ],
    };
  });

  return (
    <View
      role="img"
      aria-label={`Map: ${FERRY.name} is between Norsay and Aldvik`}
      style={StyleSheet.absoluteFill}
    >
      <Svg aria-hidden width={width} height={height}>
        {[island, home].map((land) => (
          <Path key={land} d={land} stroke={colors.shallow} strokeWidth={44} fill="none" />
        ))}
        {[island, home].map((land) => (
          <Path key={land} d={land} stroke={colors.sand} strokeWidth={14} fill={colors.white} />
        ))}
        {[island, home].map((land) => (
          <Path key={land} d={land} fill={colors.white} />
        ))}
        <Path
          d={`M${ax} ${ay}C${bx} ${by} ${cx} ${cy} ${dx} ${dy}`}
          stroke={colors.white}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="0.1 10"
          fill="none"
        />
        <Wake
          animatedProps={wake}
          stroke={colors.white}
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
        />
        <Circle cx={ax} cy={ay} r={9} fill={colors.buoy} stroke={colors.white} strokeWidth={4} />
        <Circle cx={dx} cy={dy} r={9} fill={colors.buoy} stroke={colors.white} strokeWidth={4} />
      </Svg>
      <Text
        aria-hidden
        maxFontSizeMultiplier={1.2}
        style={[styles.name, { right: 20, top: y(0.235) - 12 }]}
      >
        Norsay
      </Text>
      <Text
        aria-hidden
        maxFontSizeMultiplier={1.2}
        style={[styles.name, { left: 24, top: y(0.76) }]}
      >
        Aldvik
      </Text>
      <Animated.View style={[styles.ferry, { width: size, height: size }, place]}>
        <Ferry size={size} />
      </Animated.View>
    </View>
  );
}

/** The ferry from above, bow to the right. */
function Ferry({ size }: { size: number }) {
  return (
    <Svg aria-hidden width={size} height={size} viewBox="0 0 80 80">
      <Path d="M5 27H50Q67 29 77 40Q67 51 50 53H5Q2 53 2 50V30Q2 27 5 27Z" fill={colors.ink} />
      <Path d="M7 30H50Q64 32 72 40Q64 48 50 50H7Q5 50 5 48V32Q5 30 7 30Z" fill={colors.white} />
      <Rect x={44} y={30} width={7} height={20} rx={2} fill={colors.ink} />
      <Rect x={15} y={35} width={16} height={10} rx={5} fill={colors.buoy} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  ferry: { position: "absolute", left: 0, top: 0 },
  name: {
    ...tight,
    position: "absolute",
    fontFamily: fonts.strong,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
});
