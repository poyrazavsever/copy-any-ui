import { type ReactNode, useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, G, Path } from "react-native-svg";
import { Car, carLong } from "./car";
import type { CarKind } from "./data";
import { fit, type Route } from "./route";
import { colors, fonts, tight } from "./theme";

const Line = Animated.createAnimatedComponent(Path);
const CAR = 26;

type Props = {
  route: Route;
  goal: string;
  width: number;
  height: number;
  /** Room that buttons and words on the map need. */
  top: number;
  /** How much of the way is driven, 0 to 1. Without it there is no car yet. */
  driven?: number;
  kind?: CarKind;
  /** How long the car takes to get there from where it was, in milliseconds. */
  pace?: number;
  children?: ReactNode;
};

/** The town at night: blocks, two widths of street, a river. The way lies on top. */
export function TownMap({
  route,
  goal,
  width,
  height,
  top,
  driven,
  kind = "saloon",
  pace = 0,
  children,
}: Props) {
  const still = useReducedMotion();
  const view = fit(route, { width, height, top: top + 62, side: 46, bottom: 36 });
  const far = useSharedValue(driven ?? 0);

  useEffect(() => {
    const to = driven ?? 0;
    far.set(still || !pace ? to : withTiming(to, { duration: pace, easing: Easing.linear }));
  }, [driven, pace, still, far]);

  const { length, at, x, y, turn } = route;
  const ahead = useAnimatedProps(() => ({ strokeDashoffset: far.get() * length }));
  const place = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(far.get(), at, x) * view.scale + view.x - CAR / 2 },
      {
        translateY: interpolate(far.get(), at, y) * view.scale + view.y - carLong(kind, CAR) / 2,
      },
      { rotate: `${interpolate(far.get(), at, turn)}deg` },
    ],
  }));

  const [endX, endY] = [x[x.length - 1] ?? 0, y[y.length - 1] ?? 0];
  const [goalX, goalY] = [endX * view.scale + view.x, endY * view.scale + view.y];

  return (
    <View style={[styles.map, { width, height }]}>
      <Svg aria-hidden width={width} height={height} style={StyleSheet.absoluteFill}>
        <G transform={`translate(${view.x} ${view.y}) scale(${view.scale})`}>
          <Path
            d="M-420 190C-260 150 -160 200 -20 184S240 130 410 158S700 130 900 170"
            stroke={colors.river}
            strokeWidth={40}
            fill="none"
          />
          <G stroke={colors.street} fill="none">
            <Path
              strokeWidth={9}
              d="M-420 36.5L900 -55.6 M-420 439.3L900 408.6 M64 -300L96 700 M206 -300L226 700 M-60 -300L-28 700"
            />
            <Path
              strokeWidth={17}
              d="M-420 138L900 45.8 M-420 287.2L900 164.4 M-420 359.3L900 328.6 M101.7 -300L167 700 M257.8 -300L301.3 700 M430 -300L462 700 M-210 -300L-178 700"
            />
          </G>
          <Path
            d={route.d}
            stroke={colors.onNightMuted}
            strokeWidth={5}
            opacity={0.5}
            fill="none"
          />
          <Line
            d={route.d}
            stroke={colors.lime}
            strokeWidth={8 / Math.max(view.scale, 0.8)}
            strokeLinejoin="round"
            strokeDasharray={[length, length]}
            animatedProps={ahead}
            fill="none"
          />
          {driven === undefined && (
            <Circle
              cx={x[0]}
              cy={y[0]}
              r={9 / view.scale}
              fill={colors.night}
              stroke={colors.white}
              strokeWidth={5 / view.scale}
            />
          )}
          <Circle cx={endX} cy={endY} r={11 / view.scale} fill={colors.lime} />
          <Circle cx={endX} cy={endY} r={4 / view.scale} fill={colors.night} />
        </G>
      </Svg>
      <View
        style={[
          styles.goal,
          { top: goalY - 52 },
          goalX > width / 2
            ? { right: Math.max(12, width - goalX - 34) }
            : { left: Math.max(12, goalX - 34) },
        ]}
      >
        <Text maxFontSizeMultiplier={1.1} style={styles.goalWord}>
          {goal}
        </Text>
      </View>
      {driven !== undefined && (
        <Animated.View aria-hidden style={[styles.car, place]}>
          <Car
            kind={kind}
            width={CAR}
            paint={colors.white}
            roof={colors.white}
            glass={colors.street}
          />
        </Animated.View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  map: { overflow: "hidden", backgroundColor: colors.block },
  goal: {
    position: "absolute",
    justifyContent: "center",
    height: 32,
    paddingHorizontal: 12,
    backgroundColor: colors.white,
    borderRadius: 10,
  },
  goalWord: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.ink },
  car: { position: "absolute", top: 0, left: 0 },
});
