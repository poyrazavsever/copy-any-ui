import { StyleSheet, useWindowDimensions } from "react-native";
import Animated, {
  interpolate,
  interpolateColor,
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { hours } from "./theme";

const STOPS = [0, 1, 2, 3, 4];
/** Between the fourth and fifth moment the sun is under the sand and comes back as the moon. */
const TRAVEL = [0, 1, 2, 3, 3.5, 4];
const ACROSS = [0.16, 0.42, 0.74, 0.84, 0.84, 0.72];
const DOWN = [0.655, 0.54, 0.505, 0.63, 0.86, 0.5];

/** Sky, sun and two dunes. `y` is the hour on screen, 0 to 4, and everything follows it. */
export function Land({ y }: { y: SharedValue<number> }) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.27, height * 0.13);

  const sky = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(y.get(), STOPS, hours.sky),
  }));
  const sun = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(y.get(), STOPS, hours.sun),
    transform: [
      { translateX: interpolate(y.get(), TRAVEL, ACROSS, "clamp") * width - size / 2 },
      { translateY: interpolate(y.get(), TRAVEL, DOWN, "clamp") * height - size / 2 },
      { scale: interpolate(y.get(), [3.4, 3.6], [1, 0.6], "clamp") },
    ],
  }));
  return (
    <Animated.View aria-hidden style={[StyleSheet.absoluteFill, sky]}>
      <Animated.View style={[styles.sun, { width: size, height: size }, sun]} />
      {hours.far.map((far, index) => (
        <Dunes key={far} y={y} index={index} />
      ))}
    </Animated.View>
  );
}

/** The dunes in the light of one moment, laid over the moment before as it arrives. */
function Dunes({ y, index }: { y: SharedValue<number>; index: number }) {
  const { height } = useWindowDimensions();
  const light = useAnimatedStyle(() => ({
    opacity: index === 0 ? 1 : interpolate(y.get(), [index - 1, index], [0, 1], "clamp"),
  }));
  return (
    <Animated.View style={[styles.land, { height: height * 0.42 }, light]}>
      <Svg width="100%" height="100%" viewBox="0 0 390 350" preserveAspectRatio="none">
        <Path d="M0 92C70 80 120 14 196 14C272 14 316 88 390 100V351H0Z" fill={hours.far[index]} />
        <Path
          d="M0 140C84 132 160 92 250 92C312 92 352 114 390 120V351H0Z"
          fill={hours.near[index]}
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sun: { position: "absolute", top: 0, left: 0, borderRadius: 999 },
  land: { position: "absolute", left: 0, right: 0, bottom: 0 },
});
