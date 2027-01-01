import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import type { Tea } from "./data";
import { colors } from "./theme";

/** Wet leaves on the bottom of the glass: where each lies, how it is turned, how big. */
const LEAVES = [
  { x: 42, y: 74, turn: -14, size: 1 },
  { x: 128, y: 82, turn: 10, size: 1.25 },
  { x: 214, y: 78, turn: -24, size: 0.9 },
  { x: 282, y: 84, turn: 8, size: 1.15 },
  { x: 352, y: 72, turn: -30, size: 1 },
  { x: 84, y: 50, turn: 32, size: 0.8 },
  { x: 306, y: 50, turn: 22, size: 0.85 },
];
const LEAF = "M-40 0C-20 -18 18 -18 42 0C18 14 -20 14 -40 0Z";

type Props = {
  tea: Tea;
  drawn: SharedValue<number>;
  /** Later infusions never get as dark as the first. */
  strength: number;
  high: number;
  leavesUp: number;
};

/** Clear water that takes its colour from below, with a soft edge that climbs to the surface. */
export function Water({ tea, drawn, strength, high, leavesUp }: Props) {
  // Twice as high as the glass: the upper half fades out, the lower half is all tea.
  const climb = useAnimatedStyle(() => ({
    transform: [{ translateY: high * (0.55 - drawn.get() * 1.55) }],
  }));
  return (
    <View aria-hidden style={[StyleSheet.absoluteFill, styles.water]}>
      <Animated.View style={[styles.tea, { height: high * 2, opacity: strength }, climb]}>
        <LinearGradient
          colors={[`${tea.color}00`, tea.color, tea.color]}
          locations={[0, 0.5, 1]}
          style={styles.fill}
        />
      </Animated.View>
      <Svg
        viewBox="0 0 390 100"
        style={[styles.leaves, { bottom: leavesUp }]}
        preserveAspectRatio="xMidYMax slice"
      >
        {LEAVES.map(({ x, y, turn, size }) => (
          <Path
            key={x}
            d={LEAF}
            fill={tea.leaf}
            transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}
          />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  water: { overflow: "hidden", backgroundColor: colors.water },
  tea: { position: "absolute", left: 0, right: 0, top: 0 },
  fill: { flex: 1 },
  leaves: { position: "absolute", left: 0, right: 0, height: 100 },
});
