import { StyleSheet, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors } from "./theme";

/** From far to near. Each shape is drawn 390 wide and 400 high, then stretched over its strip. */
const RIDGES = [
  {
    color: colors.far,
    top: 0,
    d: "M0 150L70 60Q84 44 98 60L150 128L236 24Q252 6 268 24L390 170V400H0Z",
  },
  {
    color: colors.middle,
    top: 0.32,
    d: "M0 70L60 24Q76 12 92 24L210 124L300 52Q316 40 332 52L390 100V400H0Z",
  },
  {
    color: colors.near,
    top: 0.68,
    d: "M0 92C70 128 122 84 190 58C262 32 322 74 390 40V400H0Z",
  },
];
/** How much fog hangs in front of each ridge on the first day. */
const FOG = [0.96, 0.82, 0.55];

type Props = {
  clear: SharedValue<number>;
  width: number;
  height: number;
  /** The highest peak starts here, below the words. */
  from: number;
};

/** The view from the window. Sheets of fog hang between the ridges and thin out. */
export function Air({ clear, width, height, from }: Props) {
  const sky = useAnimatedStyle(() => ({ opacity: clear.get() }));
  return (
    <View aria-hidden style={styles.air}>
      <Animated.View style={[styles.sky, sky]} />
      {RIDGES.map((ridge, index) => (
        <View key={ridge.color} style={StyleSheet.absoluteFill}>
          <Svg
            width={width}
            height={(height - from) * (1 - ridge.top)}
            viewBox="0 0 390 400"
            preserveAspectRatio="none"
            style={{ position: "absolute", top: from + (height - from) * ridge.top }}
          >
            <Path d={ridge.d} fill={ridge.color} />
          </Svg>
          <Fog clear={clear} most={FOG[index] ?? 0} />
        </View>
      ))}
    </View>
  );
}

function Fog({ clear, most }: { clear: SharedValue<number>; most: number }) {
  const thin = useAnimatedStyle(() => ({ opacity: most * (1 - clear.get()) }));
  return <Animated.View style={[styles.fog, thin]} />;
}

const styles = StyleSheet.create({
  air: { ...StyleSheet.absoluteFill, overflow: "hidden", backgroundColor: colors.fog },
  sky: { ...StyleSheet.absoluteFill, backgroundColor: colors.sky },
  fog: { ...StyleSheet.absoluteFill, backgroundColor: colors.fog },
});
