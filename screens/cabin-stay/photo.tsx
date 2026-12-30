import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
} from "react-native-reanimated";
import { colors } from "./theme";

const SHAPE = 1300 / 803;
/** Where the middle cabin stands in the picture, from left to right. */
const CABIN = 0.54;
/** How far the picture drifts to each side while the stay moves through the month. */
const DRIFT = 22;

type Props = {
  width: number;
  height: number;
  scrolled: SharedValue<number>;
  /** The middle of the stay in the month, from -0.5 to 0.5. */
  middle: SharedValue<number>;
};

/** Moves slower than the page, and a little against the finger while nights are chosen. */
export function Photo({ width, height, scrolled, middle }: Props) {
  const still = useReducedMotion();
  const wide = Math.max(height * SHAPE, width + DRIFT * 4);
  const left = Math.min(-DRIFT, Math.max(width / 2 - wide * CABIN, width - wide + DRIFT));

  const slow = useAnimatedStyle(() => {
    if (still) return {};
    const y = scrolled.get();
    return {
      transform: [
        { translateX: -middle.get() * 2 * DRIFT },
        { translateY: y * (y > 0 ? 0.4 : 0.5) },
        // Pulling the page down makes the picture grow instead of showing a gap.
        { scale: y < 0 ? 1 - y / height : 1 },
      ],
    };
  });

  return (
    <View style={[styles.place, { height }]}>
      <View style={styles.frame}>
        <Animated.View style={[{ position: "absolute", left, width: wide, height }, slow]}>
          <Image
            alt="Log cabins with red doors between fir trees, on the edge of a still green lake"
            source={require("./pictures/cabins.webp")}
            contentFit="cover"
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>
      <LinearGradient
        colors={[colors.groundClear, colors.ground]}
        locations={[0, 0.92]}
        style={[styles.fade, { height: height * 0.42 }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  place: { position: "absolute", top: 0, left: 0, right: 0 },
  frame: { ...StyleSheet.absoluteFill, overflow: "hidden" },
  // A point past the edge, so no thin line of the photo is left on odd heights.
  fade: { position: "absolute", bottom: -2, left: 0, right: 0 },
});
