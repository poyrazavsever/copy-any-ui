import { StyleSheet, View } from "react-native";
import Animated, {
  interpolateColor,
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
import { colors } from "./theme";

/** The drawing is 390 by 500, and the table begins at 432. */
const BOX = { width: 390, height: 500, table: 432 };
const SHADE = "M147 150H243L285 270H105Z";
const FOOT = "M152 432c0-44 18-68 43-68s43 24 43 68Z";

type Props = { light: SharedValue<number>; width: number; height: number };

/** A lamp on a bedside table. Its light is one flat round on the wall that closes as it goes out. */
export function Lamp({ light, width, height }: Props) {
  const scale = height / BOX.height;
  const round = useAnimatedStyle(() => ({
    opacity: Math.min(light.get() * 3, 1),
    transform: [{ scale: 0.25 + light.get() * 0.75 }],
  }));
  const lit = useAnimatedStyle(() => ({ opacity: light.get() }));
  const cord = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - light.get()) * 30 * scale }],
  }));
  const bead = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(light.get(), [0, 1], [colors.lampOff, colors.lamp]),
  }));
  const size = 400 * scale;

  return (
    <View style={{ width, height }}>
      <Animated.View
        style={[
          styles.round,
          {
            left: (width - size) / 2,
            top: 226 * scale - size / 2,
            width: size,
            height: size,
            borderRadius: size / 2,
          },
          round,
        ]}
      />
      <View style={[styles.table, { top: BOX.table * scale }]} />
      <Animated.View
        style={[styles.cord, { left: width / 2 + 52 * scale, top: 210 * scale }, cord]}
      >
        <View style={[styles.string, { height: 104 * scale }]} />
        <Animated.View style={[styles.bead, bead]} />
      </Animated.View>
      <Svg style={styles.fill} width="100%" height="100%" viewBox="0 0 390 500">
        <Rect x={189} y={262} width={12} height={110} fill={colors.ground} />
        <Path d={FOOT} fill="#4A3129" />
        <Path d={SHADE} fill={colors.lampOff} />
      </Svg>
      <Animated.View style={[styles.fill, lit]}>
        <Svg width="100%" height="100%" viewBox="0 0 390 500">
          <Path d={FOOT} fill="#C2593A" />
          <Path d={SHADE} fill={colors.lamp} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  round: { position: "absolute", backgroundColor: colors.lit },
  table: { position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: colors.ground },
  cord: { position: "absolute", width: 18, alignItems: "center" },
  string: { width: 3, backgroundColor: colors.ground },
  bead: { width: 18, height: 18, borderRadius: 9 },
});
