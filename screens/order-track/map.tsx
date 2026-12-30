import { Image } from "expo-image";
import { House } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import Animated, {
  interpolate,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
} from "react-native-reanimated";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { BOX, ROUTE, TILT } from "./route";
import { colors } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const BAG = { width: 53, height: 84 };
/** The house stands beside the street, so the bag can stop next to it. */
const HOME = 50;
const DOWN = [-140, -20, 100, 220, 340, 460];
const ACROSS = [-200, -80, 40, 160, 280, 400, 520];

type Props = {
  width: number;
  height: number;
  /** Space at the top that belongs to the phone and the back button. */
  top: number;
  progress: SharedValue<number>;
};

/** A drawn town with the way through it. The whole way always fits, whatever the phone. */
export function TownMap({ width, height, top, progress }: Props) {
  // The bag stands above the line and the sheet covers the lowest part, so they need room too.
  const inner = { left: 48, top: top + Math.min(74, height * 0.17), right: 44, bottom: 56 };
  const scale = Math.min(
    (width - inner.left - inner.right) / BOX.width,
    (height - inner.top - inner.bottom) / BOX.height,
    1.25,
  );
  const x0 = (width + inner.left - inner.right - BOX.width * scale) / 2 - BOX.left * scale;
  const y0 = (height + inner.top - inner.bottom - BOX.height * scale) / 2 - BOX.top * scale;

  const done = useAnimatedProps(() => ({
    strokeDashoffset: ROUTE.length * (1 - progress.get()),
  }));
  const bag = useAnimatedStyle(() => ({
    transform: [
      { translateX: x0 + interpolate(progress.get(), ROUTE.parts, ROUTE.xs) * scale },
      { translateY: y0 + interpolate(progress.get(), ROUTE.parts, ROUTE.ys) * scale },
    ],
  }));
  const last = ROUTE.xs.length - 1;
  const line = { d: ROUTE.path, fill: "none", strokeWidth: 8, strokeLinejoin: "round" } as const;

  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={width} height={height}>
        <Rect width={width} height={height} fill={colors.mint} />
        <G transform={`translate(${x0} ${y0}) scale(${scale})`}>
          <G transform={`rotate(${TILT})`}>
            <Rect x={174} y={114} width={92} height={214} rx={10} fill={colors.mintDeep} />
            <Rect x={-66} y={-206} width={212} height={172} rx={10} fill={colors.mintDeep} />
            <Path
              d="M-400 118C-240 190 -60 118 60 152C190 190 250 168 340 190C450 214 560 160 760 210"
              stroke={colors.water}
              strokeWidth={50}
              fill="none"
            />
            {DOWN.map((y) => (
              <Rect key={y} x={-500} y={y - 10} width={1400} height={20} fill={colors.white} />
            ))}
            {ACROSS.map((x) => (
              <Rect key={x} x={x - 10} y={-500} width={20} height={1400} fill={colors.white} />
            ))}
          </G>
          <Path {...line} stroke={colors.ahead} strokeLinecap="round" />
          <AnimatedPath
            {...line}
            stroke={colors.navy}
            strokeDasharray={[ROUTE.length, ROUTE.length]}
            animatedProps={done}
          />
          <Circle cx={ROUTE.xs[0]} cy={ROUTE.ys[0]} r={11} fill={colors.navy} />
          <Circle cx={ROUTE.xs[0]} cy={ROUTE.ys[0]} r={4.5} fill={colors.white} />
        </G>
      </Svg>
      <View
        style={[
          styles.home,
          {
            left: x0 + ROUTE.xs[last] * scale - HOME - 24,
            top: y0 + ROUTE.ys[last] * scale - HOME + 10,
          },
        ]}
      >
        <House size={24} strokeWidth={2.2} color={colors.onNavy} />
      </View>
      <Animated.View style={[styles.bag, bag]}>
        <Image
          source={require("./pictures/bag.webp")}
          alt=""
          contentFit="contain"
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  home: {
    position: "absolute",
    width: HOME,
    height: HOME,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.navy,
    borderRadius: 17,
  },
  // Its foot stands on the line.
  bag: { position: "absolute", top: 8 - BAG.height, left: -BAG.width / 2, ...BAG },
});
